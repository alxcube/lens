import type { WgslSnippet } from "./snippets";

/**
 * Pipeline components of one shader.
 * @internal
 */
export interface ShaderComponents {
  /**
   * Reverse pixel mapper program: `lens_reverse_map()`, `lens_validity()`.
   */
  mapper: WgslSnippet;

  /**
   * Virtual pixel method: `lens_virtual_pixel()`.
   */
  virtualPixel: WgslSnippet;

  /**
   * Interpolation method: `lens_interpolate()`.
   */
  interpolation: WgslSnippet;

  /**
   * Color resampler: `lens_resample()`.
   */
  resampler: WgslSnippet;
}

/**
 * Compute workgroup size (both dimensions).
 * @internal
 */
export const WORKGROUP_SIZE = 8;

/**
 * Size of the `LensParams` uniform buffer, in bytes.
 * @internal
 */
export const PARAMS_SIZE = 144;

/**
 * `LensParams` values (see the shader prelude for the layout). Output pixel
 * coordinates are target image indices; "tile" coordinates are relative to
 * the tile's origin.
 * @internal
 */
export interface LensParamsValues {
  matte: ArrayLike<number>;
  background: ArrayLike<number>;
  /**
   * First position of the CPU loop: floor() of the output viewport origin.
   */
  outOrigin: [number, number];
  srcOffset: [number, number];
  /**
   * Target image size.
   */
  outSize: [number, number];
  /**
   * Source image size.
   */
  srcSize: [number, number];
  scaling: number;
  seed?: number;
  /**
   * Tile rows of this dispatch, [first, end); default all.
   */
  rows?: [number, number];
  /**
   * Tile columns of this dispatch, [first, end); default all.
   */
  cols?: [number, number];
  /**
   * Tile origin and size in the target image (the destination buffer holds
   * the tile); default the whole target.
   */
  tile?: { origin: [number, number]; size: [number, number] };
  /**
   * Source region in the source buffer: origin (source image indices) and
   * size; default the whole source.
   */
  region?: { origin: [number, number]; size: [number, number] };
  /**
   * Loop positions between the CPU loop's first position and the one that
   * writes target pixel (0, 0): 0, or 1 and/or the target width for a
   * fractional output origin (see outputGeometry()).
   */
  loopShift?: number;
  /**
   * EWA: the destination holds the pixel costs of the cost pass; pixels
   * costing more than this are left to the cooperative pass. Undefined: no
   * cost pass ran.
   */
  heavyThreshold?: number;
  /**
   * Cooperative EWA passes: first slice (or entry) of this dispatch, and the
   * number of heavy entries of the batch.
   */
  heavyStart?: number;
  heavyCount?: number;
  /**
   * Cooperative EWA passes: the batch's first entry in the heavy list.
   */
  heavyBase?: number;
}

/**
 * Writes `LensParams` (see the shader prelude for the layout) into a new
 * buffer.
 *
 * @internal
 * @param params
 */
export function encodeParams(params: LensParamsValues): ArrayBuffer {
  const buffer = new ArrayBuffer(PARAMS_SIZE);
  const f32 = new Float32Array(buffer);
  const u32 = new Uint32Array(buffer);
  const i32 = new Int32Array(buffer);
  for (let i = 0; i < 4; i++) {
    f32[i] = params.matte[i];
    f32[4 + i] = params.background[i];
  }
  const tile = params.tile ?? { origin: [0, 0], size: params.outSize };
  const region = params.region ?? { origin: [0, 0], size: params.srcSize };
  f32[8] = params.outOrigin[0];
  f32[9] = params.outOrigin[1];
  f32[10] = params.srcOffset[0];
  f32[11] = params.srcOffset[1];
  u32[12] = params.outSize[0];
  u32[13] = params.outSize[1];
  u32[14] = params.srcSize[0];
  u32[15] = params.srcSize[1];
  f32[16] = params.scaling;
  u32[17] = params.seed ?? 0;
  u32[18] = params.rows ? params.rows[0] : 0;
  u32[19] = params.rows ? params.rows[1] : tile.size[1];
  u32[20] = tile.origin[0];
  u32[21] = tile.origin[1];
  u32[22] = tile.size[0];
  u32[23] = tile.size[1];
  i32[24] = region.origin[0];
  i32[25] = region.origin[1];
  u32[26] = region.size[0];
  u32[27] = region.size[1];
  u32[28] = params.loopShift ?? 0;
  f32[29] = params.heavyThreshold ?? 0;
  u32[30] = params.heavyThreshold === undefined ? 0 : 1;
  u32[31] = params.heavyStart ?? 0;
  u32[32] = params.heavyCount ?? 0;
  u32[33] = params.cols ? params.cols[0] : 0;
  u32[34] = params.cols ? params.cols[1] : tile.size[0];
  u32[35] = params.heavyBase ?? 0;
  return buffer;
}

/**
 * Shared declarations and helpers. Colors are straight RGBA in quantum units
 * (0..255), as on CPU: source pixels are exact integers, so sums of them,
 * halves (Average, Blend, Gray virtual pixels) and the rounding of the
 * result match the CPU exactly where f32 can represent the values. Images
 * are packed RGBA8 read and written with bit operations, no texture sampler,
 * so interpolation is exactly the CPU algorithm.
 */
const PRELUDE = /* wgsl */ `
struct LensParams {
  matte: vec4f,
  background: vec4f,
  outOrigin: vec2f,
  srcOffset: vec2f,
  outSize: vec2u,
  srcSize: vec2u,
  scaling: f32,
  // Random virtual pixels: per-run seed.
  seed: u32,
  // Tile rows of this dispatch: [rowStart, rowEnd) (banded dispatches).
  rowStart: u32,
  rowEnd: u32,
  // Tile in the target image; lens_dst holds the tile.
  tileOrigin: vec2u,
  tileSize: vec2u,
  // Source region held by lens_src (source image indices).
  regionOrigin: vec2i,
  regionSize: vec2u,
  // Fractional output origin: see lens_output_point().
  loopShift: u32,
  // EWA: lens_dst holds the cost pass's pixel costs (costPass = 1); pixels
  // costing more than heavyThreshold are left to the cooperative pass.
  heavyThreshold: f32,
  costPass: u32,
  // Cooperative EWA passes: first slice / entry of the dispatch, entries of
  // the batch.
  heavyStart: u32,
  heavyCount: u32,
  // Tile columns of this dispatch: [colStart, colEnd).
  colStart: u32,
  colEnd: u32,
  // Cooperative EWA passes: the batch's first entry in the heavy list.
  heavyBase: u32,
}

@group(0) @binding(0) var<uniform> lens_params: LensParams;
@group(0) @binding(1) var<storage, read> lens_src: array<u32>;
@group(0) @binding(2) var<storage, read> lens_coeffs: array<f32>;
@group(0) @binding(3) var<storage, read_write> lens_dst: array<u32>;
// Resampler data (EWA: weight lookup table and ellipse limits).
@group(0) @binding(4) var<storage, read> lens_resampler: array<f32>;

const LENS_MAGICK_EPSILON: f32 = 1.0e-12;

// Output pixel of this invocation (set by main()).
var<private> lens_invocation: vec2u;

// ImageMagick PerceptibleReciprocal() (perceptibleReciprocal()).
fn lens_perceptible_reciprocal(x: f32) -> f32 {
  let s = select(1.0, -1.0, x < 0.0);
  if (s * x >= LENS_MAGICK_EPSILON) {
    return 1.0 / x;
  }
  return s / LENS_MAGICK_EPSILON;
}

const LENS_PI: f32 = 3.14159265358979;
const LENS_PI_2: f32 = 1.57079632679490;
const LENS_PI_4: f32 = 0.785398163397448;

// sin and cos of x (Cephes sinf()/cosf(): Cody-Waite reduction to an octant
// and minimax polynomials), about 1 ulp for |x| < 8192. WGSL's built-ins
// only promise an absolute error of 2^-11 (a quarter pixel at a 500 px
// radius), so the mappers use these, which give the same result on every
// device.
fn lens_sincos(x: f32) -> vec2f {
  let ax = abs(x);
  var j = u32(ax * 1.27323954473516);
  var y = f32(j);
  if ((j & 1u) == 1u) {
    j += 1u;
    y += 1.0;
  }
  j = j & 7u;
  let z = ((ax - y * 0.78515625) - y * 2.4187564849853515625e-4) - y * 3.77489497744594108e-8;
  let zz = z * z;
  let c = ((2.443315711809948e-5 * zz - 1.388731625493765e-3) * zz + 4.166664568298827e-2) * zz * zz - 0.5 * zz + 1.0;
  let s = ((-1.9515295891e-4 * zz + 8.3321608736e-3) * zz - 1.6666654611e-1) * zz * z + z;
  var r: vec2f;
  switch j {
    case 0u: { r = vec2f(s, c); }
    case 2u: { r = vec2f(c, -s); }
    case 4u: { r = vec2f(-s, -c); }
    default: { r = vec2f(-c, s); }
  }
  return vec2f(select(r.x, -r.x, x < 0.0), r.y);
}

// atan(x) (Cephes atanf()), about 1 ulp, see lens_sincos().
fn lens_atan(x: f32) -> f32 {
  let ax = abs(x);
  var y = 0.0;
  var t = ax;
  if (ax > 2.414213562373095) {
    y = LENS_PI_2;
    t = -1.0 / ax;
  } else if (ax > 0.4142135623730950) {
    y = LENS_PI_4;
    t = (ax - 1.0) / (ax + 1.0);
  }
  let z = t * t;
  y += (((8.05374449538e-2 * z - 1.38776856032e-1) * z + 1.99777106478e-1) * z - 3.33329491539e-1) * z * t + t;
  return select(y, -y, x < 0.0);
}

// atan2(y, x) as Math.atan2() for finite arguments (a zero is taken as +0).
fn lens_atan2(y: f32, x: f32) -> f32 {
  if (x == 0.0) {
    if (y > 0.0) {
      return LENS_PI_2;
    }
    return select(0.0, -LENS_PI_2, y < 0.0);
  }
  let a = lens_atan(y / x);
  if (x < 0.0) {
    return select(a + LENS_PI, a - LENS_PI, y < 0.0);
  }
  return a;
}

// Source pixel by image index, in range, in quantum units. lens_src holds
// the source region the tile reads (the whole source if it fits).
fn lens_source(x: i32, y: i32) -> vec4f {
  let r = vec2i(x, y) - lens_params.regionOrigin;
  let v = lens_src[u32(r.y) * lens_params.regionSize.x + u32(r.x)];
  return vec4f(
    f32(v & 0xffu),
    f32((v >> 8u) & 0xffu),
    f32((v >> 16u) & 0xffu),
    f32(v >> 24u)
  );
}

// Alpha weight (0..1) of a pixel, as quantumScale * alpha in
// readAlphaWeighted(); exactly 1 for opaque pixels.
fn lens_alpha_weight(p: vec4f) -> f32 {
  return select(p.a / 255.0, 1.0, p.a == 255.0);
}

// Rounds to quantum and clamps (toQuantum(): Math.round(), halves up).
fn lens_to_quantum(c: vec4f) -> vec4f {
  return clamp(floor(c + 0.5), vec4f(0.0), vec4f(255.0));
}

// Floored division of an image index by an extent, as IM
// VirtualPixelModulo() (virtualPixelModulo()): (quotient, remainder), the
// remainder in [0, extent - 1].
fn lens_virtual_pixel_modulo(offset: i32, extent: i32) -> vec2i {
  var q = offset / extent;
  var r = offset - q * extent;
  if (r < 0) {
    q -= 1;
    r += extent;
  }
  return vec2i(q, r);
}

// Source pixel at integer viewport coordinates, virtual pixels outside
// (AbstractVirtualPixelDecorator.getPixelColor()).
fn lens_pixel(x: f32, y: f32) -> vec4f {
  let xi = i32(floor(x - lens_params.srcOffset.x));
  let yi = i32(floor(y - lens_params.srcOffset.y));
  let size = vec2i(lens_params.srcSize);
  if (xi >= 0 && xi < size.x && yi >= 0 && yi < size.y) {
    return lens_source(xi, yi);
  }
  return lens_virtual_pixel(xi, yi);
}

// 'Plus' blend of the color with the matte by validity (compositeBlend()).
fn lens_composite_blend(p: vec4f, alpha: f32, q: vec4f, beta: f32) -> vec4f {
  let sa = alpha * p.a / 255.0;
  let da = beta * q.a / 255.0;
  let g = clamp(sa + da, 0.0, 1.0);
  let r = lens_perceptible_reciprocal(g);
  return floor(vec4f(r * (sa * p.rgb + da * q.rgb), 255.0 * g) + 0.5);
}

// Packs a quantum color as RGBA8. Rounds half to even and clamps, as
// Uint8ClampedArray does with the color the CPU writes (fractional only for
// Gray virtual pixels and the colors given in options).
fn lens_pack(c: vec4f) -> u32 {
  let q = vec4u(clamp(round(c), vec4f(0.0), vec4f(255.0)));
  return q.x | (q.y << 8u) | (q.z << 16u) | (q.w << 24u);
}

// Shader point of target pixel g ((x + 0.5) * scaling of the CPU loop
// position that writes it) in xy; z is 0 if no loop position writes g.
// The CPU loop runs x from floor(x1) and writes floor(x - x1): with a
// fractional origin every write lands loopShift pixels (in row-major
// order) before its loop position, wrapping into the previous row, and the
// last loopShift pixels are never written.
fn lens_output_point(g: vec2u) -> vec3f {
  var position = vec2f(g);
  if (lens_params.loopShift != 0u) {
    let w = lens_params.outSize.x;
    let k = g.y * w + g.x + lens_params.loopShift;
    if (k >= w * lens_params.outSize.y) {
      return vec3f(0.0);
    }
    position = vec2f(f32(k % w), f32(k / w));
  }
  return vec3f((lens_params.outOrigin + position + 0.5) * lens_params.scaling, 1.0);
}

// Color of target pixel g: the resampler loop (PointResampler /
// EwaResampler getResampledColor()), as the matte, resampled or blended.
fn lens_output_color(p: vec2f) -> vec4f {
  let scaling = lens_params.scaling;
  let validity = lens_validity(p, scaling);
  var color = lens_params.matte;
  if (validity > 0.0) {
    color = lens_resample(p, lens_reverse_map(p));
    if (validity < 1.0) {
      color = lens_composite_blend(color, validity, lens_params.matte, 1.0 - validity);
    }
  }
  return color;
}

// Tile pixel of a dispatch invocation, or false past the dispatch's rows
// and columns.
fn lens_tile_pixel(id: vec3u, t: ptr<function, vec2u>) -> bool {
  *t = vec2u(id.x + lens_params.colStart, id.y + lens_params.rowStart);
  return (*t).x < lens_params.colEnd && (*t).y < lens_params.rowEnd;
}

// Footprint pass: the bounding box of the source image indices the tile
// reads (min x, min y, max x, max y), by atomics; set to (max, max, min,
// min) before the pass.
@group(0) @binding(9) var<storage, read_write> lens_footprint_box: array<atomic<i32>, 4>;

// Source image index of a viewport coordinate, clamped to i32.
fn lens_footprint_index(c: f32, offset: f32) -> i32 {
  return i32(clamp(floor(c - offset), -1.0e9, 1.0e9));
}
`;

/**
 * Entry point: the resampler loop (PointResampler / EwaResampler
 * getResampledColor()) for one output pixel.
 */
const MAIN = /* wgsl */ `
@compute @workgroup_size(${WORKGROUP_SIZE}, ${WORKGROUP_SIZE})
fn main(@builtin(global_invocation_id) id: vec3u) {
  var t: vec2u;
  if (!lens_tile_pixel(id, &t)) {
    return;
  }
  let index = t.y * lens_params.tileSize.x + t.x;
  // Heavy EWA pixel: the cooperative pass computes it.
  if (lens_params.costPass != 0u && bitcast<f32>(lens_dst[index]) > lens_params.heavyThreshold) {
    return;
  }
  let g = lens_params.tileOrigin + t;
  let p = lens_output_point(g);
  if (p.z == 0.0) {
    return;
  }
  lens_invocation = g;
  lens_dst[index] = lens_pack(lens_output_color(p.xy));
}

// Bounding box of the source pixels the tile reads (see
// lens_footprint_box): reduced in the workgroup first (one global atomic
// per workgroup, not per pixel: software adapters serialise atomics).
var<workgroup> lens_footprint_group: array<atomic<i32>, 4>;

@compute @workgroup_size(${WORKGROUP_SIZE}, ${WORKGROUP_SIZE})
fn lens_footprint(
  @builtin(global_invocation_id) id: vec3u,
  @builtin(local_invocation_index) local: u32
) {
  if (local == 0u) {
    atomicStore(&lens_footprint_group[0], 0x7fffffff);
    atomicStore(&lens_footprint_group[1], 0x7fffffff);
    atomicStore(&lens_footprint_group[2], -0x7fffffff - 1);
    atomicStore(&lens_footprint_group[3], -0x7fffffff - 1);
  }
  workgroupBarrier();
  var t: vec2u;
  if (lens_tile_pixel(id, &t)) {
    let p = lens_output_point(lens_params.tileOrigin + t);
    if (p.z != 0.0 && lens_validity(p.xy, lens_params.scaling) > 0.0) {
      let box = lens_resample_footprint(p.xy, lens_reverse_map(p.xy));
      if (box.x <= box.z) {
        let offset = lens_params.srcOffset;
        atomicMin(&lens_footprint_group[0], lens_footprint_index(box.x, offset.x));
        atomicMin(&lens_footprint_group[1], lens_footprint_index(box.y, offset.y));
        atomicMax(&lens_footprint_group[2], lens_footprint_index(box.z, offset.x));
        atomicMax(&lens_footprint_group[3], lens_footprint_index(box.w, offset.y));
      }
    }
  }
  workgroupBarrier();
  if (local == 0u) {
    atomicMin(&lens_footprint_box[0], atomicLoad(&lens_footprint_group[0]));
    atomicMin(&lens_footprint_box[1], atomicLoad(&lens_footprint_group[1]));
    atomicMax(&lens_footprint_box[2], atomicLoad(&lens_footprint_group[2]));
    atomicMax(&lens_footprint_box[3], atomicLoad(&lens_footprint_group[3]));
  }
}
`;

/**
 * Returns the pipeline cache key of given components.
 *
 * @internal
 * @param components
 */
export function getShaderKey(components: ShaderComponents): string {
  return `${components.mapper.key}|${components.virtualPixel.key}|${components.interpolation.key}|${components.resampler.key}`;
}

/**
 * Composes the compute shader from its components' snippets.
 *
 * Fixed signatures:
 * * mapper: `fn lens_reverse_map(p: vec2f) -> vec2f` (output pixel centre to
 *   source coordinates), `fn lens_validity(p: vec2f, scaling: f32) -> f32`
 *   (0 invalid, 1 valid, in between blended with the matte) and
 *   `fn lens_partial_derivatives(p: vec2f) -> vec4f` (dux, duy, dvx, dvy, as
 *   getPartialDerivatives(); used by EWA), reading `lens_coeffs`; helpers `lens_sincos()`, `lens_atan()`, `lens_atan2()`
 *   give device-independent trigonometry;
 * * virtual pixels: `fn lens_virtual_pixel(x: i32, y: i32) -> vec4f`, for
 *   image indices outside the source;
 * * interpolation: `fn lens_interpolate(x: f32, y: f32) -> vec4f`, reading
 *   pixels with `lens_pixel(x, y)` at integer-valued viewport coordinates;
 * * resampler: `fn lens_resample(p: vec2f, uv: vec2f) -> vec4f` (color of
 *   output pixel centre `p` mapped to source point `uv`; point: the
 *   interpolation at `uv - 0.5`), reading `lens_resampler`, and
 *   `fn lens_resample_footprint(p: vec2f, uv: vec2f) -> vec4f`, the
 *   bounding box (min x, min y, max x, max y, in source viewport
 *   coordinates; empty if min > max) of the source pixels `lens_resample()`
 *   reads, virtual pixels included (their reads are bounded by the source
 *   region, see sourceRegion()).
 *
 * Colors are in quantum units (0..255, `lens_params.matte` and
 * `.background` included). Interpolators round their result with
 * `lens_to_quantum()` where the CPU interpolator rounds (toQuantum()).
 *
 * @internal
 * @param components
 */
export function composeShader(components: ShaderComponents): string {
  // Module-scope WGSL declarations may come in any order.
  return [
    PRELUDE,
    components.virtualPixel.code,
    components.mapper.code,
    components.interpolation.code,
    components.resampler.code,
    MAIN,
  ].join("\n");
}
