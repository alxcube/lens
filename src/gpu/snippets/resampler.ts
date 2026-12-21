import { EwaResampler } from "../../color-resampler";
import { VirtualPixelMethod } from "../../pixel-accessor";
import type { ReversePixelMapper } from "../../pixel-mapper";
import type { Color } from "../../types";
import { WORKGROUP_SIZE } from "../composeShader";
import { averageCode } from "./interpolation";
import type { MapperCoefficientsContext, WgslSnippet } from "./WgslSnippet";

/**
 * GPU program of a color resampler: WGSL code defining
 * `fn lens_resample(p: vec2f, uv: vec2f) -> vec4f` (the color of the output
 * pixel centre `p`, in shader coordinates, that maps to the source point
 * `uv`), which may read its data from `lens_resampler: array<f32>`.
 * @internal
 */
export interface ResamplerProgram extends WgslSnippet {
  /**
   * Returns the data the code reads from `lens_resampler`, at least one
   * value. Read when processing (the output scaling is set by then).
   *
   * @param context
   */
  data(context: MapperCoefficientsContext): number[];

  /**
   * Entry points estimating the work, for resamplers whose cost varies per
   * pixel (EWA): `pixels` writes the cost of each output pixel (f32 bits) to
   * `lens_dst`, `rows` writes the sum and the largest pixel cost of each
   * row to `lens_ewa_rows` (binding 5). Costs are in samples (source pixels
   * read).
   */
  readonly costEntryPoints?: { readonly pixels: string; readonly rows: string };

  /**
   * Returns the cost of every output pixel (samples) when it is the same
   * for all of them and known from the data, so no cost pass is needed.
   *
   * @param data The data() values.
   */
  uniformPixelCost?(data: ArrayLike<number>): number | undefined;
}

/**
 * Cost of an output pixel besides the source pixels it reads (validity,
 * mapping, ellipse setup), in samples, for the cost estimate.
 * @internal
 */
export const PIXEL_BASE_COST = 16;

/**
 * Point resampler (PointResampler): the interpolation method at the mapped
 * point.
 * @internal
 */
export const pointResamplerProgram: ResamplerProgram = {
  key: "point",
  code: /* wgsl */ `
fn lens_resample(p: vec2f, uv: vec2f) -> vec4f {
  return lens_interpolate(uv.x - 0.5, uv.y - 0.5);
}
`,
  data: () => [0],
};

/**
 * Offsets in the EWA resampler data (`lens_resampler`).
 * @internal
 */
export const EWA_DATA = {
  /** Weight lookup table length. */
  lutSize: 0,
  /** Squared working support of the filter. */
  supportSq: 1,
  /** 4 × source viewport area: the ellipse area limit. */
  areaLimit: 2,
  /** Source viewport x1, y1, x2, y2. */
  viewport: 3,
  /** Source average color (limit reached, periodic virtual pixels). */
  averageColor: 7,
  /** 1 if the ellipse below is set (constant partial derivatives). */
  constantEllipse: 11,
  /** A, B, C (scaled to the table), uLimit, vLimit, uWidth, slope, limit. */
  ellipse: 12,
  /** The weight lookup table. */
  lut: 20,
} as const;

/**
 * WGSL condition: the ellipse needs no resampling, a single pixel lookup
 * gives the color (EwaResampler.doesntNeedResampling()).
 *
 * @param method
 */
function noResamplingCondition(method: VirtualPixelMethod): string {
  const outside = {
    left: "u + e.uLimit < x1",
    right: "u - e.uLimit > x2",
    top: "v + e.vLimit < y1",
    bottom: "v - e.vLimit > y2",
  };
  switch (method) {
    case VirtualPixelMethod.TRANSPARENT:
    case VirtualPixelMethod.BACKGROUND:
    case VirtualPixelMethod.BLACK:
    case VirtualPixelMethod.WHITE:
    case VirtualPixelMethod.GRAY:
      return `e.limit || ${outside.left} || ${outside.right} || ${outside.top} || ${outside.bottom}`;
    case VirtualPixelMethod.EDGE:
      return [
        `(${outside.left} && ${outside.top})`,
        `(${outside.left} && ${outside.bottom})`,
        `(${outside.right} && ${outside.top})`,
        `(${outside.right} && ${outside.bottom})`,
      ].join(" || ");
    case VirtualPixelMethod.HORIZONTAL_TILE:
      return `${outside.top} || ${outside.bottom}`;
    case VirtualPixelMethod.VERTICAL_TILE:
      return `${outside.left} || ${outside.right}`;
    default:
      return "false";
  }
}

/**
 * WGSL statement returning the color when the ellipse is too large to
 * resample (the 'limit reached' switch of EwaResampler.getWeightedAverage()).
 *
 * @param method
 */
function limitReachedColor(method: VirtualPixelMethod): string {
  switch (method) {
    case VirtualPixelMethod.EDGE:
    case VirtualPixelMethod.HORIZONTAL_TILE_EDGE:
    case VirtualPixelMethod.VERTICAL_TILE_EDGE:
      // An averaged neighbourhood (the Average interpolator).
      return "return lens_ewa_average(u, v);";
    case VirtualPixelMethod.HORIZONTAL_TILE:
    case VirtualPixelMethod.VERTICAL_TILE:
      // The background pixel.
      return "return lens_pixel(x1 - 1.0, y1 - 1.0);";
    default: {
      const o = EWA_DATA.averageColor;
      return `return vec4f(lens_resampler[${o}], lens_resampler[${o + 1}], lens_resampler[${o + 2}], lens_resampler[${o + 3}]);`;
    }
  }
}

/**
 * Virtual pixel methods whose 'limit reached' color is the source average
 * color.
 *
 * @param method
 */
function usesAverageColor(method: VirtualPixelMethod): boolean {
  return (
    method === VirtualPixelMethod.MIRROR ||
    method === VirtualPixelMethod.RANDOM ||
    method === VirtualPixelMethod.TILE
  );
}

/**
 * Returns the EWA program code for given virtual pixel method.
 *
 * Port of EwaResampler (ImageMagick resample.c, ScaleResampleFilter(),
 * ClampUpAxes() and ResamplePixelColor()) in f32. Where the f64 formulas
 * lose most f32 digits, mathematically equal stable forms are used:
 * * s2² = det² / s1² instead of (‖J‖² - √discriminant) / 2, which cancels
 *   for long thin ellipses;
 * * A·C - B²/4 is (major_mag·minor_mag)², the unscaled F (Lagrange's
 *   identity for the axis vectors), so uLimit = √(C·support²),
 *   vLimit = √(A·support²);
 * * the ellipse quotient Q is computed per pixel, not by forward
 *   differences, which accumulate f32 error along long scan lines.
 *
 * @param method
 */
function ewaCode(method: VirtualPixelMethod): string {
  const d = EWA_DATA;
  return /* wgsl */ `
struct LensEllipse {
  A: f32,
  B: f32,
  C: f32,
  uLimit: f32,
  vLimit: f32,
  uWidth: f32,
  slope: f32,
  limit: bool,
}

${averageCode("lens_ewa_average", 2, "floor($)")}

// False for infinities and NaN (checked on the bits: compilers may assume
// floats are finite).
fn lens_ewa_is_finite(x: f32) -> bool {
  return (bitcast<u32>(x) & 0x7f800000u) != 0x7f800000u;
}

// EwaResampler.setupEllipse(): ClampUpAxes(), the ellipse coefficients,
// scaled to the filter support and to index the weight lookup table.
fn lens_ewa_ellipse(p: vec2f, scaling: f32) -> LensEllipse {
  var e: LensEllipse;
  if (lens_resampler[${d.constantEllipse}] != 0.0) {
    // Constant partial derivatives: set up on CPU, in f64.
    e.A = lens_resampler[${d.ellipse}];
    e.B = lens_resampler[${d.ellipse + 1}];
    e.C = lens_resampler[${d.ellipse + 2}];
    e.uLimit = lens_resampler[${d.ellipse + 3}];
    e.vLimit = lens_resampler[${d.ellipse + 4}];
    e.uWidth = lens_resampler[${d.ellipse + 5}];
    e.slope = lens_resampler[${d.ellipse + 6}];
    e.limit = lens_resampler[${d.ellipse + 7}] != 0.0;
    return e;
  }
  let supportSq = lens_resampler[${d.supportSq}];
  let j = lens_partial_derivatives(p) * scaling;
  let m = max(max(abs(j.x), abs(j.y)), max(abs(j.z), abs(j.w)));
  // The largest singular value is at least m, so the ellipse area
  // (uWidth·vLimit = major·minor·support²) is at least m·support²: past
  // the area limit, as on CPU. Decided here, before the squares overflow
  // f32 (from m ~ 1e9).
  if (!lens_ewa_is_finite(m) || (m > 1.0e8 && m * supportSq > lens_resampler[${d.areaLimit}])) {
    e.limit = true;
    e.uLimit = 3.0e38;
    e.vLimit = 3.0e38;
    return e;
  }

  // ClampUpAxes(): [a b; c d] = [dux duy; dvx dvy].
  let a = j.x;
  let b = j.y;
  let c = j.z;
  let dd = j.w;
  let n11 = a * a + b * b;
  let n12 = a * c + b * dd;
  let n21 = n12;
  let n22 = c * c + dd * dd;
  let det = a * dd - b * c;
  let twice_det = det + det;
  let frobenius_squared = n11 + n22;
  let discriminant = (frobenius_squared + twice_det) * (frobenius_squared - twice_det);
  let sqrt_discriminant = sqrt(max(discriminant, 0.0));
  let s1s1 = 0.5 * (frobenius_squared + sqrt_discriminant);
  // s1s1 · s2s2 = det²: stable where the textbook difference cancels.
  let s2s2 = select(0.0, (det * det) / s1s1, s1s1 > 0.0);
  let s1s1minusn11 = s1s1 - n11;
  let s1s1minusn22 = s1s1 - n22;
  let larger = s1s1minusn11 * s1s1minusn11 >= s1s1minusn22 * s1s1minusn22;
  let temp_u11 = select(s1s1minusn22, n12, larger);
  let temp_u21 = select(n21, s1s1minusn11, larger);
  let norm = sqrt(temp_u11 * temp_u11 + temp_u21 * temp_u21);
  let u11 = select(1.0, temp_u11 / norm, norm > 0.0);
  let u21 = select(0.0, temp_u21 / norm, norm > 0.0);
  // Clamp the singular values up to 1.
  let major_mag = select(sqrt(s1s1), 1.0, s1s1 <= 1.0);
  let minor_mag = select(sqrt(s2s2), 1.0, s2s2 <= 1.0);
  let major_x = u11 * major_mag;
  let major_y = u21 * major_mag;
  let minor_x = -u21 * minor_mag;
  let minor_y = u11 * minor_mag;

  // initEllipse()
  var A = major_y * major_y + minor_y * minor_y;
  var B = -2.0 * (major_x * major_y + minor_x * minor_y);
  var C = major_x * major_x + minor_x * minor_x;
  let F0 = (major_mag * minor_mag) * (major_mag * minor_mag);

  // scaleEllipse(). A·C - B²/4 = F0.
  let F = F0 * supportSq;
  e.uLimit = sqrt(C * supportSq);
  e.vLimit = sqrt(A * supportSq);
  e.uWidth = sqrt(F / A);
  e.slope = -B / (2.0 * A);
  // Check the absolute area of the parallelogram involved.
  if (e.uWidth * e.vLimit > lens_resampler[${d.areaLimit}]) {
    e.limit = true;
    return e;
  }
  // Scale ellipse formula to directly index the Filter Lookup Table.
  let scale = lens_resampler[${d.lutSize}] / F;
  e.A = A * scale;
  e.B = B * scale;
  e.C = C * scale;
  return e;
}

// EwaResampler.doesntNeedResampling().
fn lens_ewa_no_resampling(u: f32, v: f32, e: LensEllipse) -> bool {
  let x1 = lens_resampler[${d.viewport}];
  let y1 = lens_resampler[${d.viewport + 1}];
  let x2 = lens_resampler[${d.viewport + 2}];
  let y2 = lens_resampler[${d.viewport + 3}];
  return ${noResamplingCondition(method)};
}

// False for an ellipse whose bounds aren't finite numbers.
fn lens_ewa_is_scannable(e: LensEllipse) -> bool {
  return lens_ewa_is_finite(e.vLimit) && lens_ewa_is_finite(e.uWidth) && lens_ewa_is_finite(e.slope);
}

// EwaResampler.getWeightedAverage() at source point (u, v) (u0, v0 there).
fn lens_ewa_weighted_average(u: f32, v: f32, e: LensEllipse) -> vec4f {
  if (lens_ewa_no_resampling(u, v, e)) {
    // The area being resampled is simply a solid color.
    return lens_pixel(u, v);
  }
  if (e.limit) {
    let x1 = lens_resampler[${d.viewport}];
    let y1 = lens_resampler[${d.viewport + 1}];
    ${limitReachedColor(method)}
  }
  if (!lens_ewa_is_scannable(e)) {
    // NaN ellipse: no pixel is scanned on CPU.
    return lens_interpolate(u, v);
  }

  let lutSize = lens_resampler[${d.lutSize}];
  // Parallelogram bounding box fitted to the ellipse centred at (u, v).
  let v1 = i32(ceil(v - e.vLimit));
  let v2 = i32(floor(v + e.vLimit));
  // IM: uw = (ssize_t)(2*Uwidth)+1, truncated.
  let uw = i32(2.0 * e.uWidth) + 1;
  var color = vec3f(0.0);
  var alpha = 0.0;
  var divisorM = 0.0;
  var divisorC = 0.0;
  for (var vi = v1; vi <= v2; vi++) {
    let fv = f32(vi);
    let V = fv - v;
    // first pixel in scanline
    let ustart = ceil(u + V * e.slope - e.uWidth);
    let qv = e.C * V * V;
    let bv = e.B * V;
    for (var i = 0; i < uw; i++) {
      let fu = ustart + f32(i);
      let U = fu - u;
      // Q = ellipse quotient (if Q < F then pixel is inside ellipse)
      let Q = (e.A * U + bv) * U + qv;
      // (int) truncates toward zero: -1 < Q < 0 is index 0.
      if (Q > -1.0 && Q < lutSize) {
        var weight = lens_resampler[${d.lut}u + u32(i32(Q))];
        let p = lens_pixel(fu, fv);
        alpha += weight * p.a;
        divisorM += weight;
        weight *= lens_alpha_weight(p);
        color += p.rgb * weight;
        divisorC += weight;
      }
    }
  }
  if (divisorM <= LENS_MAGICK_EPSILON || divisorC <= LENS_MAGICK_EPSILON) {
    // Not enough pixels, or bad weighting: direct interpolation.
    return lens_interpolate(u, v);
  }
  return lens_to_quantum(vec4f(color / divisorC, alpha / divisorM));
}

// EwaResampler.getResampledColor() after the validity test.
fn lens_resample(p: vec2f, uv: vec2f) -> vec4f {
  let e = lens_ewa_ellipse(p, lens_params.scaling);
  return lens_ewa_weighted_average(uv.x - 0.5, uv.y - 0.5, e);
}

// Cost estimate: sum and largest pixel cost per output row.
@group(0) @binding(5) var<storage, read_write> lens_ewa_rows: array<f32>;

// Samples output pixel p costs: the parallelogram the scan visits, plus
// ${PIXEL_BASE_COST} for the rest.
fn lens_ewa_cost(p: vec2f) -> f32 {
  let scaling = lens_params.scaling;
  if (lens_validity(p, scaling) <= 0.0) {
    return ${PIXEL_BASE_COST}.0;
  }
  let uv = lens_reverse_map(p) - 0.5;
  let e = lens_ewa_ellipse(p, scaling);
  if (lens_ewa_no_resampling(uv.x, uv.y, e) || e.limit || !lens_ewa_is_scannable(e)) {
    return ${PIXEL_BASE_COST}.0;
  }
  let rows = floor(uv.y + e.vLimit) - ceil(uv.y - e.vLimit) + 1.0;
  return ${PIXEL_BASE_COST}.0 + max(rows, 0.0) * (floor(2.0 * e.uWidth) + 1.0);
}

// Writes the cost of each output pixel (rows [rowStart, rowEnd)) to
// lens_dst, as f32 bits.
@compute @workgroup_size(${WORKGROUP_SIZE}, ${WORKGROUP_SIZE})
fn lens_ewa_cost_pixels(@builtin(global_invocation_id) id: vec3u) {
  // Every binding the cost passes use, so their automatic layouts are
  // the same for every mapper.
  _ = lens_coeffs[0];
  if (id.x >= lens_params.outSize.x || id.y >= lens_params.outSize.y) {
    return;
  }
  lens_invocation = id.xy;
  let p = (lens_params.outOrigin + vec2f(id.xy) + 0.5) * lens_params.scaling;
  lens_dst[id.y * lens_params.outSize.x + id.x] = bitcast<u32>(lens_ewa_cost(p));
}

// Sums the pixel costs of each output row, and finds the largest, into
// lens_ewa_rows (sum, max per row).
@compute @workgroup_size(64)
fn lens_ewa_cost_rows(@builtin(global_invocation_id) id: vec3u) {
  let width = lens_params.outSize.x;
  if (id.x >= lens_params.outSize.y) {
    return;
  }
  var sum = 0.0;
  var largest = 0.0;
  for (var x = 0u; x < width; x++) {
    let cost = bitcast<f32>(lens_dst[id.x * width + x]);
    sum += cost;
    largest = max(largest, cost);
  }
  lens_ewa_rows[id.x * 2u] = sum;
  lens_ewa_rows[id.x * 2u + 1u] = largest;
}
`;
}

/**
 * Returns the GPU program of an EWA resampler: the CPU resampler's own
 * weight lookup table (any filter, presets and custom weighting functions
 * included, gives a table of numbers), its support and the source viewport.
 * For mappers with constant partial derivatives the ellipse is set up once,
 * in f64, by the resampler itself, as the CPU does at the first pixel.
 *
 * @internal
 * @param resampler
 * @param mapper
 * @param method Virtual pixel method of the job.
 */
export function compileEwaResampler(
  resampler: EwaResampler,
  mapper: ReversePixelMapper & {
    readonly isConstantPartialDerivatives: boolean;
    getPartialDerivatives(x: number, y: number): number[];
  },
  method: VirtualPixelMethod
): ResamplerProgram {
  const lut = resampler.getWeightLookupTable();
  return {
    key: `ewa-${method}`,
    code: ewaCode(method),
    costEntryPoints: {
      pixels: "lens_ewa_cost_pixels",
      rows: "lens_ewa_cost_rows",
    },
    uniformPixelCost: (data) => {
      if (!data[EWA_DATA.constantEllipse]) {
        return undefined;
      }
      const e = EWA_DATA.ellipse;
      if (data[e + 7]) {
        return PIXEL_BASE_COST;
      }
      // As lens_ewa_cost(), ignoring the shortcuts: an upper bound.
      const rows = 2 * Math.ceil(data[e + 4]) + 1;
      return PIXEL_BASE_COST + rows * (Math.trunc(2 * data[e + 5]) + 1);
    },
    data: () => {
      const viewport = resampler["imageViewport"];
      const data = new Array<number>(EWA_DATA.lut + lut.length).fill(0);
      data[EWA_DATA.lutSize] = lut.length;
      data[EWA_DATA.supportSq] = resampler["supportSq"];
      data[EWA_DATA.areaLimit] = 4 * resampler["imageArea"];
      data[EWA_DATA.viewport] = viewport.x1;
      data[EWA_DATA.viewport + 1] = viewport.y1;
      data[EWA_DATA.viewport + 2] = viewport.x2;
      data[EWA_DATA.viewport + 3] = viewport.y2;
      let limitReached = true;
      if (mapper.isConstantPartialDerivatives) {
        const [dux, duy, dvx, dvy] = mapper.getPartialDerivatives(0, 0);
        // The resampler's own f64 setup; its ellipse is set up again when it
        // runs on CPU.
        resampler["setupEllipse"](dux, duy, dvx, dvy);
        limitReached = resampler["limitReached"];
        const e = EWA_DATA.ellipse;
        data[EWA_DATA.constantEllipse] = 1;
        data[e] = resampler["A"];
        data[e + 1] = resampler["B"];
        data[e + 2] = resampler["C"];
        data[e + 3] = resampler["uLimit"];
        data[e + 4] = resampler["vLimit"];
        data[e + 5] = resampler["uWidth"];
        data[e + 6] = resampler["slope"];
        data[e + 7] = limitReached ? 1 : 0;
      }
      if (usesAverageColor(method) && limitReached) {
        const average: Color = resampler["getImageAverageColor"]();
        for (let i = 0; i < 4; i++) {
          data[EWA_DATA.averageColor + i] = average[i];
        }
      }
      for (let i = 0; i < lut.length; i++) {
        data[EWA_DATA.lut + i] = lut[i];
      }
      return data;
    },
  };
}

/**
 * Returns true if given resampler is the built-in EWA resampler (exact
 * class: a subclass may override its methods).
 *
 * @internal
 * @param resampler
 */
export function isBuiltInEwaResampler(
  resampler: unknown
): resampler is EwaResampler {
  return (
    typeof resampler === "object" &&
    resampler !== null &&
    resampler.constructor === EwaResampler
  );
}
