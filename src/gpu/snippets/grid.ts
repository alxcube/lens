import {
  GRID_NODE_STRIDE,
  GridMapper,
  type GridInterpolation,
} from "../../pixel-mapper";
import type { MapperSnippet } from "./WgslSnippet";

/**
 * Index of the first node in the GridMapper coefficients: the header.
 * @internal
 */
export const GRID_HEADER_SIZE = 16;

/**
 * Splits a number into an f32 and the f32 of its rounding error, so that
 * `hi + lo` keeps about 48 bits of it.
 *
 * @param value
 */
function splitF32(value: number): [number, number] {
  const hi = Math.fround(value);
  return [hi, Math.fround(value - hi)];
}

/**
 * Shared WGSL of both interpolations: the node reads, the cell lookup and
 * the validity.
 */
const GRID_COMMON = /* wgsl */ `
const LENS_GRID_STRIDE = ${GRID_NODE_STRIDE}u;
const LENS_GRID_NODES = ${GRID_HEADER_SIZE}u;

// Cell coordinates of p: (p - origin) / step, origin split in hi + lo so
// that p - origin keeps its bits at large coordinates.
fn lens_grid_f(p: vec2f) -> vec2f {
  let d = (p - vec2f(lens_coeffs[0], lens_coeffs[1])) -
    vec2f(lens_coeffs[2], lens_coeffs[3]);
  return d * vec2f(lens_coeffs[4], lens_coeffs[5]);
}

// Four numbers of a node, from index k.
fn lens_grid_n4(k: u32) -> vec4f {
  return vec4f(lens_coeffs[k], lens_coeffs[k + 1u], lens_coeffs[k + 2u],
    lens_coeffs[k + 3u]);
}

// Cell of cell coordinates f, its index clamped as GridMapper does: the
// coefficient index of node (i, j) (k00; node (i + 1, j) follows at
// k00 + stride) and of node (i, j + 1) (k01), and the local coordinates
// (s, t) = f - (i, j).
struct LensGridCell {
  k00: u32,
  k01: u32,
  st: vec2f,
}

fn lens_grid_cell(f: vec2f) -> LensGridCell {
  let columns = lens_coeffs[6];
  let rows = lens_coeffs[7];
  let ij = min(max(floor(f), vec2f(0.0)), vec2f(columns - 2.0, rows - 2.0));
  let row = u32(columns) * LENS_GRID_STRIDE;
  let k00 = LENS_GRID_NODES + u32(ij.y) * row + u32(ij.x) * LENS_GRID_STRIDE;
  return LensGridCell(k00, k00 + row, f - ij);
}

// Adds the place origin (hi + lo) to an interpolated place.
fn lens_grid_place(local: vec2f) -> vec2f {
  return (local + vec2f(lens_coeffs[10], lens_coeffs[11])) +
    vec2f(lens_coeffs[8], lens_coeffs[9]);
}

// GridMapper.getValidity().
fn lens_validity(p: vec2f, scaling: f32) -> f32 {
  let f = lens_grid_f(p);
  if (!(f.x >= 0.0 && f.y >= 0.0 && f.x <= lens_coeffs[6] - 1.0 &&
      f.y <= lens_coeffs[7] - 1.0)) {
    return 0.0;
  }
  let cell = lens_grid_cell(f);
  let k10 = cell.k00 + LENS_GRID_STRIDE;
  let k11 = cell.k01 + LENS_GRID_STRIDE;
  // "placed" flags (1 or 0) of the 4 nodes.
  if (lens_coeffs[cell.k00 + 9u] * lens_coeffs[k10 + 9u] *
      lens_coeffs[cell.k01 + 9u] * lens_coeffs[k11 + 9u] == 0.0) {
    return 0.0;
  }
  if (lens_coeffs[12] == 0.0) {
    return 1.0;
  }
  let s = cell.st.x;
  let t = cell.st.y;
  let w = (1.0 - t) * ((1.0 - s) * lens_coeffs[cell.k00 + 8u] +
      s * lens_coeffs[k10 + 8u]) +
    t * ((1.0 - s) * lens_coeffs[cell.k01 + 8u] + s * lens_coeffs[k11 + 8u]);
  return clamp(0.5 + w / scaling, 0.0, 1.0);
}

// Place (x) and its derivatives along s (y) and t (z) of the cell, for the
// axis whose 4 numbers start at offset (0: u, 4: v).
fn lens_grid_eval(cell: LensGridCell, offset: u32) -> vec3f {
  let a = lens_grid_n4(cell.k00 + offset);
  let b = lens_grid_n4(cell.k00 + LENS_GRID_STRIDE + offset);
  let c = lens_grid_n4(cell.k01 + offset);
  let d = lens_grid_n4(cell.k01 + LENS_GRID_STRIDE + offset);
  return lens_grid_patch(a, b, c, d, cell.st.x, cell.st.y);
}

fn lens_reverse_map(p: vec2f) -> vec2f {
  let cell = lens_grid_cell(lens_grid_f(p));
  return lens_grid_place(vec2f(lens_grid_eval(cell, 0u).x,
    lens_grid_eval(cell, 4u).x));
}

// GridMapper.getPartialDerivatives(): per step, times 1 / step.
fn lens_partial_derivatives(p: vec2f) -> vec4f {
  let cell = lens_grid_cell(lens_grid_f(p));
  let u = lens_grid_eval(cell, 0u);
  let v = lens_grid_eval(cell, 4u);
  let inv = vec2f(lens_coeffs[4], lens_coeffs[5]);
  return vec4f(u.y * inv.x, u.z * inv.y, v.y * inv.x, v.z * inv.y);
}
`;

/**
 * Patch of one axis from the corner nodes a (i, j), b (i + 1, j),
 * c (i, j + 1), d (i + 1, j + 1), each `(p, p_s, p_t, p_st)`: the
 * GridMapper formulas with their grouping.
 */
const PATCH_CODE: Record<GridInterpolation, string> = {
  bilinear: /* wgsl */ `
fn lens_grid_patch(a: vec4f, b: vec4f, c: vec4f, d: vec4f, s: f32, t: f32)
    -> vec3f {
  let s1 = 1.0 - s;
  let t1 = 1.0 - t;
  return vec3f(
    t1 * (s1 * a.x + s * b.x) + t * (s1 * c.x + s * d.x),
    t1 * (b.x - a.x) + t * (d.x - c.x),
    s1 * (c.x - a.x) + s * (d.x - b.x)
  );
}
`,
  bicubic: /* wgsl */ `
fn lens_grid_patch(a: vec4f, b: vec4f, c: vec4f, d: vec4f, s: f32, t: f32)
    -> vec3f {
  let s2 = s * s;
  let t2 = t * t;
  let h1s = 3.0 * s2 - 2.0 * s2 * s;
  let h0s = 1.0 - h1s;
  let g0s = s2 * s - 2.0 * s2 + s;
  let g1s = s2 * s - s2;
  let h1t = 3.0 * t2 - 2.0 * t2 * t;
  let h0t = 1.0 - h1t;
  let g0t = t2 * t - 2.0 * t2 + t;
  let g1t = t2 * t - t2;
  // Basis derivatives.
  let dh1s = 6.0 * s - 6.0 * s2;
  let dg0s = 3.0 * s2 - 4.0 * s + 1.0;
  let dg1s = 3.0 * s2 - 2.0 * s;
  let dh1t = 6.0 * t - 6.0 * t2;
  let dg0t = 3.0 * t2 - 4.0 * t + 1.0;
  let dg1t = 3.0 * t2 - 2.0 * t;
  // Columns of the cell along s, with the t basis applied.
  let c0 = a.x * h0t + a.z * g0t + c.x * h1t + c.z * g1t;
  let cs0 = a.y * h0t + a.w * g0t + c.y * h1t + c.w * g1t;
  let c1 = b.x * h0t + b.z * g0t + d.x * h1t + d.z * g1t;
  let cs1 = b.y * h0t + b.w * g0t + d.y * h1t + d.w * g1t;
  return vec3f(
    h0s * c0 + g0s * cs0 + h1s * c1 + g1s * cs1,
    dh1s * (c1 - c0) + dg0s * cs0 + dg1s * cs1,
    // Rows of the cell along t, with the s basis applied.
    dh1t * (h0s * (c.x - a.x) + g0s * (c.y - a.y) + h1s * (d.x - b.x) +
        g1s * (d.y - b.y)) +
      dg0t * (h0s * a.z + g0s * a.w + h1s * b.z + g1s * b.w) +
      dg1t * (h0s * c.z + g0s * c.w + h1s * d.z + g1s * d.w)
  );
}
`,
};

/**
 * GridMapper: one program per interpolation (`grid-bicubic`,
 * `grid-bilinear`), so a new table never compiles a new pipeline. The
 * coefficients are a header of GRID_HEADER_SIZE numbers, then the packed
 * table (GridMapperTable.nodes) as is:
 *
 * `[x0 hi, y0 hi, x0 lo, y0 lo, 1 / sx, 1 / sy, columns, rows,
 * u0 hi, v0 hi, u0 lo, v0 lo, hasValidity, 0, 0, 0, nodes…]`
 *
 * The origins are split into two f32 (hi + lo): `(p - hi) - lo` keeps the
 * cell coordinates exact to about 1e-7 cells at output coordinates of 10⁶,
 * and the place origin is added last. A cell's "placed" test multiplies the
 * flags of its 4 nodes. The cost per pixel is constant (32 node reads), so
 * there is no pixelCost(). Tables larger than the device's storage buffer
 * limit run on CPU (`"mapper-too-large"`).
 * @internal
 */
export const gridSnippet: MapperSnippet = {
  name: "GridMapper",
  supports: (mapper) => mapper.constructor === GridMapper,
  compile: (mapper) => {
    const table = (mapper as GridMapper).table;
    return {
      key: `grid-${table.interpolation}`,
      code: GRID_COMMON + PATCH_CODE[table.interpolation],
      coefficients: () => {
        const { nodes } = table;
        const data = new Float32Array(GRID_HEADER_SIZE + nodes.length);
        const [x0, x0lo] = splitF32(table.origin[0]);
        const [y0, y0lo] = splitF32(table.origin[1]);
        const [u0, u0lo] = splitF32(table.placeOrigin[0]);
        const [v0, v0lo] = splitF32(table.placeOrigin[1]);
        data.set([
          x0,
          y0,
          x0lo,
          y0lo,
          1 / table.step[0],
          1 / table.step[1],
          table.columns,
          table.rows,
          u0,
          v0,
          u0lo,
          v0lo,
          table.hasValidity ? 1 : 0,
        ]);
        data.set(nodes, GRID_HEADER_SIZE);
        return data;
      },
    };
  },
};
