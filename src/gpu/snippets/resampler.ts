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
   * pixel (EWA), and computing the heavy pixels cooperatively (see
   * EWA_ENTRY_POINTS). Costs are in samples (source pixels read).
   */
  readonly costEntryPoints?: typeof EWA_ENTRY_POINTS;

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

// The interpolation's neighbourhood (at most 4 pixels from the point).
fn lens_resample_footprint(p: vec2f, uv: vec2f) -> vec4f {
  _ = lens_resampler[0];
  return vec4f(uv - 4.5, uv + 3.5);
}
`,
  data: () => [0],
};

/**
 * EWA entry points besides `main`:
 * * `pixels` (cost pass): writes the cost of each tile pixel (f32 bits) to
 *   `lens_dst` and appends the pixels costing more than the heavy threshold
 *   to `lens_ewa_heavy` (binding 6: count, then pixel index and sample
 *   count per entry);
 * * `rows`: writes per tile row the cost of its light pixels (heavy ones
 *   count PIXEL_BASE_COST) and its largest pixel cost to `lens_ewa_rows`
 *   (binding 5);
 * * `slices`: one workgroup of EWA_GROUP_SIZE invocations per slice (up to
 *   EWA_SLICE_SAMPLES samples) of a heavy pixel's scan, reduced into
 *   `lens_ewa_partial` (binding 8); `lens_ewa_work` (binding 7) holds the
 *   first slice of every entry of the batch, then the entry of every slice;
 * * `finalize`: one invocation per heavy entry, sums its slices in order and
 *   writes the pixel's color.
 * @internal
 */
export const EWA_ENTRY_POINTS = {
  pixels: "lens_ewa_cost_pixels",
  rows: "lens_ewa_cost_rows",
  slices: "lens_ewa_heavy_slices",
  finalize: "lens_ewa_heavy_finalize",
} as const;

/**
 * Invocations of a cooperative EWA workgroup (one slice of a heavy pixel).
 * @internal
 */
export const EWA_GROUP_SIZE = 64;

/**
 * Samples of one slice of a heavy pixel's scan (EWA_GROUP_SIZE invocations
 * share it: 512 samples each, about 50 µs on an RTX 4070).
 * @internal
 */
export const EWA_SLICE_SAMPLES = 32768;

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
 * WGSL statement returning the footprint of the 'limit reached' color (see
 * limitReachedColor()).
 *
 * @param method
 */
function limitReachedFootprint(method: VirtualPixelMethod): string {
  switch (method) {
    case VirtualPixelMethod.EDGE:
    case VirtualPixelMethod.HORIZONTAL_TILE_EDGE:
    case VirtualPixelMethod.VERTICAL_TILE_EDGE:
      return "return near;";
    default:
      // The source average or the background color (the corner outside the
      // source is a background pixel for the tile methods): no read.
      return "return vec4f(1.0, 1.0, -1.0, -1.0);";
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

// Sums of an EWA scan (EwaResampler.getWeightedAverage()).
struct LensEwaSums {
  color: vec3f,
  alpha: f32,
  divisorM: f32,
  divisorC: f32,
}

// Adds source pixel (fu, fv) with ellipse quotient Q to the sums.
fn lens_ewa_add(Q: f32, fu: f32, fv: f32, s: ptr<function, LensEwaSums>) {
  // (int) truncates toward zero: -1 < Q < 0 is index 0.
  if (Q > -1.0 && Q < lens_resampler[${d.lutSize}]) {
    var weight = lens_resampler[${d.lut}u + u32(i32(Q))];
    let p = lens_pixel(fu, fv);
    (*s).alpha += weight * p.a;
    (*s).divisorM += weight;
    weight *= lens_alpha_weight(p);
    (*s).color += p.rgb * weight;
    (*s).divisorC += weight;
  }
}

// The color from the sums of the scan at (u, v).
fn lens_ewa_result(u: f32, v: f32, s: LensEwaSums) -> vec4f {
  if (s.divisorM <= LENS_MAGICK_EPSILON || s.divisorC <= LENS_MAGICK_EPSILON) {
    // Not enough pixels, or bad weighting: direct interpolation.
    return lens_interpolate(u, v);
  }
  return lens_to_quantum(vec4f(s.color / s.divisorC, s.alpha / s.divisorM));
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

  // Parallelogram bounding box fitted to the ellipse centred at (u, v).
  let v1 = i32(ceil(v - e.vLimit));
  let v2 = i32(floor(v + e.vLimit));
  // IM: uw = (ssize_t)(2*Uwidth)+1, truncated.
  let uw = i32(2.0 * e.uWidth) + 1;
  var s = LensEwaSums(vec3f(0.0), 0.0, 0.0, 0.0);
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
      lens_ewa_add((e.A * U + bv) * U + qv, fu, fv, &s);
    }
  }
  return lens_ewa_result(u, v, s);
}

// EwaResampler.getResampledColor() after the validity test.
fn lens_resample(p: vec2f, uv: vec2f) -> vec4f {
  let e = lens_ewa_ellipse(p, lens_params.scaling);
  return lens_ewa_weighted_average(uv.x - 0.5, uv.y - 0.5, e);
}

// Source pixels lens_resample() reads: the scan's parallelogram, or the
// neighbourhood of the point for single lookups and interpolation.
fn lens_resample_footprint(p: vec2f, uv: vec2f) -> vec4f {
  let u = uv.x - 0.5;
  let v = uv.y - 0.5;
  let near = vec4f(u - 4.0, v - 4.0, u + 4.0, v + 4.0);
  let e = lens_ewa_ellipse(p, lens_params.scaling);
  if (lens_ewa_no_resampling(u, v, e)) {
    return near;
  }
  if (e.limit) {
    ${limitReachedFootprint(method)}
  }
  if (!lens_ewa_is_scannable(e)) {
    return near;
  }
  let du = e.uWidth + abs(e.slope) * e.vLimit + 2.0;
  let dv = e.vLimit + 2.0;
  return vec4f(min(near.xy, vec2f(u - du, v - dv)), max(near.zw, vec2f(u + du, v + dv)));
}

// Cost pass: per tile row, the cost of its light pixels and the largest
// pixel cost.
@group(0) @binding(5) var<storage, read_write> lens_ewa_rows: array<f32>;
// Heavy pixels: count, then (tile pixel index, samples) per entry.
@group(0) @binding(6) var<storage, read_write> lens_ewa_heavy: array<atomic<u32>>;
// Cooperative pass: first slice of every entry of the batch (and the end),
// then the entry of every slice.
@group(0) @binding(7) var<storage, read> lens_ewa_work: array<u32>;
// Cooperative pass: per slice (color, alpha) and (divisorM, divisorC).
@group(0) @binding(8) var<storage, read_write> lens_ewa_partial: array<vec4f>;

struct LensEwaCost {
  // Samples the pixel costs, plus ${PIXEL_BASE_COST} for the rest.
  cost: f32,
  // Samples of the scan's parallelogram (rows × width); 0xffffffff past 2^31.
  samples: u32,
}

// Samples output pixel p costs: the parallelogram the scan visits, plus
// ${PIXEL_BASE_COST} for the rest.
fn lens_ewa_cost(p: vec2f) -> LensEwaCost {
  let scaling = lens_params.scaling;
  var c = LensEwaCost(${PIXEL_BASE_COST}.0, 0u);
  if (lens_validity(p, scaling) <= 0.0) {
    return c;
  }
  let uv = lens_reverse_map(p) - 0.5;
  let e = lens_ewa_ellipse(p, scaling);
  if (lens_ewa_no_resampling(uv.x, uv.y, e) || e.limit || !lens_ewa_is_scannable(e)) {
    return c;
  }
  let rows = max(f32(i32(floor(uv.y + e.vLimit)) - i32(ceil(uv.y - e.vLimit)) + 1), 0.0);
  let width = f32(i32(2.0 * e.uWidth) + 1);
  let samples = rows * width;
  c.cost += samples;
  c.samples = select(0xffffffffu, u32(rows) * u32(width), samples < 2147483648.0);
  return c;
}

// Writes the cost of each pixel of the dispatch to lens_dst (f32 bits) and
// lists the heavy ones.
@compute @workgroup_size(${WORKGROUP_SIZE}, ${WORKGROUP_SIZE})
fn lens_ewa_cost_pixels(@builtin(global_invocation_id) id: vec3u) {
  // Every binding the pass uses, so its automatic layout is the same for
  // every mapper.
  _ = lens_coeffs[0];
  _ = lens_resampler[0];
  var t: vec2u;
  if (!lens_tile_pixel(id, &t)) {
    return;
  }
  let index = t.y * lens_params.tileSize.x + t.x;
  let g = lens_params.tileOrigin + t;
  let p = lens_output_point(g);
  var c = LensEwaCost(0.0, 0u);
  if (p.z != 0.0) {
    lens_invocation = g;
    c = lens_ewa_cost(p.xy);
  }
  lens_dst[index] = bitcast<u32>(c.cost);
  if (c.cost > lens_params.heavyThreshold) {
    let entry = atomicAdd(&lens_ewa_heavy[0], 1u);
    // Past the capacity only counted: the tile is split.
    if (2u * entry + 2u < arrayLength(&lens_ewa_heavy)) {
      atomicStore(&lens_ewa_heavy[2u * entry + 1u], index);
      atomicStore(&lens_ewa_heavy[2u * entry + 2u], c.samples);
    }
  }
}

// Per tile row: the cost of its light pixels (heavy ones count
// ${PIXEL_BASE_COST}, the main pass skips them) and its largest pixel cost.
@compute @workgroup_size(64)
fn lens_ewa_cost_rows(@builtin(global_invocation_id) id: vec3u) {
  let width = lens_params.tileSize.x;
  if (id.x >= lens_params.tileSize.y) {
    return;
  }
  var light = 0.0;
  var largest = 0.0;
  for (var x = 0u; x < width; x++) {
    let cost = bitcast<f32>(lens_dst[id.x * width + x]);
    light += select(cost, ${PIXEL_BASE_COST}.0, cost > lens_params.heavyThreshold);
    largest = max(largest, cost);
  }
  lens_ewa_rows[id.x * 2u] = light;
  lens_ewa_rows[id.x * 2u + 1u] = largest;
}

// Heavy entry of the batch (heavyBase + entry): its target pixel, shader
// point and mapped point.
struct LensEwaHeavyPixel {
  index: u32,
  g: vec2u,
  p: vec2f,
  uv: vec2f,
}

fn lens_ewa_heavy_pixel(entry: u32) -> LensEwaHeavyPixel {
  var h: LensEwaHeavyPixel;
  h.index = atomicLoad(&lens_ewa_heavy[2u * (lens_params.heavyBase + entry) + 1u]);
  let width = lens_params.tileSize.x;
  h.g = lens_params.tileOrigin + vec2u(h.index % width, h.index / width);
  h.p = lens_output_point(h.g).xy;
  h.uv = lens_reverse_map(h.p) - 0.5;
  return h;
}

var<workgroup> lens_ewa_group_color: array<vec4f, ${EWA_GROUP_SIZE}>;
var<workgroup> lens_ewa_group_divisors: array<vec2f, ${EWA_GROUP_SIZE}>;

// One slice of a heavy pixel's scan: its samples (rows × width of the
// parallelogram, row-major) [slice · ${EWA_SLICE_SAMPLES}, + ${EWA_SLICE_SAMPLES}), shared by the
// workgroup and reduced into lens_ewa_partial. The last slice of a pixel
// runs to the end of the parallelogram as this pass computes it.
@compute @workgroup_size(${EWA_GROUP_SIZE})
fn lens_ewa_heavy_slices(
  @builtin(workgroup_id) group: vec3u,
  @builtin(local_invocation_index) local: u32
) {
  _ = lens_coeffs[0];
  _ = lens_src[0];
  let slice = group.x + lens_params.heavyStart;
  let entry = lens_ewa_work[lens_params.heavyCount + 1u + slice];
  let first = lens_ewa_work[entry];
  let last = lens_ewa_work[entry + 1u] - 1u;
  let h = lens_ewa_heavy_pixel(entry);
  lens_invocation = h.g;
  let u = h.uv.x;
  let v = h.uv.y;
  let e = lens_ewa_ellipse(h.p, lens_params.scaling);
  let v1 = i32(ceil(v - e.vLimit));
  let v2 = i32(floor(v + e.vLimit));
  let uw = u32(i32(2.0 * e.uWidth) + 1);
  let samples = u32(max(v2 - v1 + 1, 0)) * uw;
  let start = (slice - first) * ${EWA_SLICE_SAMPLES}u;
  let end = select(min(samples, start + ${EWA_SLICE_SAMPLES}u), samples, slice == last);
  var s = LensEwaSums(vec3f(0.0), 0.0, 0.0, 0.0);
  for (var k = start + local; k < end; k += ${EWA_GROUP_SIZE}u) {
    let fv = f32(v1 + i32(k / uw));
    let V = fv - v;
    let ustart = ceil(u + V * e.slope - e.uWidth);
    let fu = ustart + f32(k % uw);
    let U = fu - u;
    lens_ewa_add((e.A * U + e.B * V) * U + e.C * V * V, fu, fv, &s);
  }
  lens_ewa_group_color[local] = vec4f(s.color, s.alpha);
  lens_ewa_group_divisors[local] = vec2f(s.divisorM, s.divisorC);
  workgroupBarrier();
  for (var stride = ${EWA_GROUP_SIZE / 2}u; stride > 0u; stride >>= 1u) {
    if (local < stride) {
      lens_ewa_group_color[local] += lens_ewa_group_color[local + stride];
      lens_ewa_group_divisors[local] += lens_ewa_group_divisors[local + stride];
    }
    workgroupBarrier();
  }
  if (local == 0u) {
    lens_ewa_partial[2u * slice] = lens_ewa_group_color[0];
    lens_ewa_partial[2u * slice + 1u] = vec4f(lens_ewa_group_divisors[0], 0.0, 0.0);
  }
}

// The color of every heavy entry [heavyStart, heavyCount) of the batch:
// its slices summed in order, then as lens_output_color().
@compute @workgroup_size(64)
fn lens_ewa_heavy_finalize(@builtin(global_invocation_id) id: vec3u) {
  _ = lens_coeffs[0];
  _ = lens_src[0];
  _ = lens_resampler[0];
  let entry = id.x + lens_params.heavyStart;
  if (entry >= lens_params.heavyCount) {
    return;
  }
  let h = lens_ewa_heavy_pixel(entry);
  lens_invocation = h.g;
  var s = LensEwaSums(vec3f(0.0), 0.0, 0.0, 0.0);
  for (var slice = lens_ewa_work[entry]; slice < lens_ewa_work[entry + 1u]; slice++) {
    let c = lens_ewa_partial[2u * slice];
    let d = lens_ewa_partial[2u * slice + 1u];
    s.color += c.rgb;
    s.alpha += c.a;
    s.divisorM += d.x;
    s.divisorC += d.y;
  }
  let scaling = lens_params.scaling;
  var color = lens_ewa_result(h.uv.x, h.uv.y, s);
  let validity = lens_validity(h.p, scaling);
  if (validity < 1.0) {
    color = lens_composite_blend(color, validity, lens_params.matte, 1.0 - validity);
  }
  lens_dst[h.index] = lens_pack(color);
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
    costEntryPoints: EWA_ENTRY_POINTS,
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
