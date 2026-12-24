import { Viewport, type ViewportLiteral } from "../../../pixel-accessor";
import type { Point } from "../../../types";
import { InvalidArgument, InvalidArgumentsLength } from "../../../exception";
import {
  isEwaReversePixelMapper,
  type EwaReversePixelMapper,
  type PartialDerivatives,
} from "../../EwaReversePixelMapper";
import type { ReversePixelMapper } from "../../ReversePixelMapper";

/**
 * How GridMapper interpolates between its nodes.
 *
 * - `"bicubic"`: a bicubic Hermite patch per cell, C1 (smooth places and
 *   continuous derivatives) across cell borders.
 * - `"bilinear"`: a bilinear patch per cell, from the places of its 4 corner
 *   nodes. Continuous places, derivatives jump at cell borders.
 */
export type GridInterpolation = "bicubic" | "bilinear";

/**
 * Options of the GridMapper constructor.
 */
export interface GridMapperOptions {
  /**
   * Position of the first node (column 0, row 0), in the coordinates
   * `reverseMap()` receives (output viewport coordinates).
   */
  origin: readonly [number, number];

  /**
   * Node step `[sx, sy]`, both > 0: node (i, j) is at
   * `(origin[0] + i * sx, origin[1] + j * sy)`.
   */
  step: readonly [number, number];

  /**
   * Number of node columns, an integer >= 2.
   */
  columns: number;

  /**
   * Number of node rows, an integer >= 2.
   */
  rows: number;

  /**
   * Source place `(u, v)` of every node, row by row (`2 * columns * rows`
   * numbers), in the coordinates `reverseMap()` returns. NaN (in u or v)
   * means the node has no source place.
   */
  places: ArrayLike<number>;

  /**
   * Optional partial derivatives `(du/dx, du/dy, dv/dx, dv/dy)` of every
   * node, row by row (`4 * columns * rows` numbers). Used as given for the
   * bicubic patches; estimated from the places when omitted. Ignored for
   * nodes without a place.
   */
  derivatives?: ArrayLike<number>;

  /**
   * Optional signed validity of every node (`columns * rows` finite numbers),
   * positive inside the valid area, for example the distance to its edge in
   * output pixels. See GridMapper.getValidity().
   */
  validity?: ArrayLike<number>;

  /**
   * Interpolation between nodes. Default `"bicubic"`.
   */
  interpolation?: GridInterpolation;
}

/**
 * Options of GridMapper.fromMapper().
 */
export interface GridMapperFromMapperOptions {
  /**
   * Largest accepted error, in output pixels. Default 0.05.
   */
  maxError?: number;

  /**
   * Largest accepted number of nodes. Default 65536.
   */
  maxNodes?: number;

  /**
   * Interpolation of the table. Default `"bicubic"`.
   */
  interpolation?: GridInterpolation;

  /**
   * Fixed node step (a number for both axes, or `[sx, sy]`): the table is
   * built with it, without the error search. Pass the same step to tables of
   * neighbouring tiles for identical places and derivatives on their common
   * edges.
   */
  step?: number | readonly [number, number];
}

/**
 * Numbers per node in GridMapperTable.nodes.
 * @internal
 */
export const GRID_NODE_STRIDE = 10;

/**
 * Prepared table of a GridMapper, the exact inputs of its interpolation, for
 * uploading to the GPU as is.
 * @internal
 */
export interface GridMapperTable {
  /**
   * Node (0, 0) position `[x0, y0]`.
   */
  readonly origin: readonly [number, number];

  /**
   * Node step `[sx, sy]`.
   */
  readonly step: readonly [number, number];

  /**
   * Node columns.
   */
  readonly columns: number;

  /**
   * Node rows.
   */
  readonly rows: number;

  /**
   * Table origin `[u0, v0]`, added to every interpolated place.
   */
  readonly placeOrigin: readonly [number, number];

  /**
   * Interpolation.
   */
  readonly interpolation: GridInterpolation;

  /**
   * True when node validity was given (else a fully placed cell is valid 1).
   */
  readonly hasValidity: boolean;

  /**
   * GRID_NODE_STRIDE numbers per node, row by row:
   * `[u, u_s, u_t, u_st, v, v_s, v_t, v_st, validity, placed]`, where `u`,
   * `v` are relative to placeOrigin and the derivatives are per step (cell
   * coordinates s, t): `u_s = sx * du/dx`, `u_t = sy * du/dy`,
   * `u_st = sx * sy * d²u/dxdy`. `placed` is 1 or 0; a node without a place
   * has zeros in the first 8 numbers. `validity` is 0 when not given.
   */
  readonly nodes: Float64Array;
}

/**
 * Finite difference along one axis of the values `f[base + k * stride]`,
 * `k` in `[0, count)`, at index `k`, using only placed nodes, in units of
 * the node step: central where both neighbours are placed, else the
 * second-order one-sided difference where two nodes on one side are placed
 * (forward first), else the first-order one-sided difference (forward
 * first), else 0.
 */
function difference(
  f: Float64Array,
  placed: Uint8Array,
  nodeBase: number,
  nodeStride: number,
  offset: number,
  k: number,
  count: number
): number {
  const at = (n: number) => (nodeBase + n * nodeStride) * GRID_NODE_STRIDE;
  const has = (n: number) =>
    n >= 0 && n < count && placed[nodeBase + n * nodeStride] === 1;
  const f0 = f[at(k) + offset];
  if (has(k - 1) && has(k + 1)) {
    return (f[at(k + 1) + offset] - f[at(k - 1) + offset]) / 2;
  }
  if (has(k + 1) && has(k + 2)) {
    return (-3 * f0 + 4 * f[at(k + 1) + offset] - f[at(k + 2) + offset]) / 2;
  }
  if (has(k - 1) && has(k - 2)) {
    return (3 * f0 - 4 * f[at(k - 1) + offset] + f[at(k - 2) + offset]) / 2;
  }
  if (has(k + 1)) {
    return f[at(k + 1) + offset] - f0;
  }
  if (has(k - 1)) {
    return f0 - f[at(k - 1) + offset];
  }
  return 0;
}

/**
 * Checks a node step argument.
 */
function checkStep(step: readonly number[], name: string): [number, number] {
  if (
    step.length !== 2 ||
    !(step[0] > 0 && step[1] > 0) ||
    !Number.isFinite(step[0]) ||
    !Number.isFinite(step[1])
  ) {
    throw new InvalidArgument(
      `${name} must be two finite numbers > 0, got [${step.join(", ")}]`
    );
  }
  return [step[0], step[1]];
}

/**
 * Reverse pixel mapper given by a table: the source places of a regular grid
 * of nodes over the output, interpolated between them. A Lens extension with
 * no ImageMagick equivalent: it makes any mapping (for example a map
 * projection) a built-in mapper, so it can run on the GPU backend.
 *
 * Node (i, j) is at `origin + (i * sx, j * sy)`. A point in the cell of nodes
 * (i, j), (i + 1, j), (i, j + 1), (i + 1, j + 1) has cell coordinates
 * `s = (x - x0) / sx - i`, `t = (y - y0) / sy - j` in [0, 1], and is
 * interpolated from these 4 nodes:
 *
 * - bilinear: `p = (1-s)(1-t) p00 + s(1-t) p10 + (1-s)t p01 + st p11`;
 * - bicubic (default): a bicubic Hermite patch from the place `p`, the
 *   derivatives `p_s = sx * dp/dx`, `p_t = sy * dp/dy` and the cross
 *   derivative `p_st = sx * sy * d²p/dxdy` of each corner, with the basis
 *   `H0 = 2s³ - 3s² + 1`, `H1 = 3s² - 2s³`, `G0 = s³ - 2s² + s`,
 *   `G1 = s³ - s²`: `p = Σ corners (a, b) of p_ab Ha(s) Hb(t) +
 *   p_s,ab Ga(s) Hb(t) + p_t,ab Ha(s) Gb(t) + p_st,ab Ga(s) Gb(t)`.
 *
 * Bicubic node derivatives: the given `derivatives`, used as they are; else
 * estimated from the places by finite differences along the row (for p_s)
 * and the column (for p_t), using only placed nodes: central where both
 * neighbours are placed, else the second-order one-sided difference
 * `(∓3 p0 ± 4 p1 ∓ p2) / 2` where the next two nodes on one side are placed
 * (the forward side first), else the first-order one-sided difference, else
 * 0. The cross derivative is always estimated, with the same rule:
 * `p_st = (D_t(p_s) + D_s(p_t)) / 2`, the average of the difference of p_s
 * along the column and of p_t along the row. This reproduces exactly any
 * mapping whose u and v are polynomials of total degree 3 when exact
 * derivatives are given (degree 2 without), as long as the cross-derivative
 * differences have 3 placed nodes.
 *
 * Validity: points outside the grid are invalid (0), and so are points in a
 * cell where any of the 4 nodes has no source place. Without `validity`
 * every other point is valid (1). With `validity`, a point of a fully placed
 * cell has the bilinear interpolation `w` of its 4 node values, mapped to an
 * anti-aliased band one output pixel wide as the ImageMagick Perspective
 * horizon: `clamp(0.5 + w / scaling, 0, 1)`, where `scaling` is the
 * getValidity() scaling (1 / outputScaling). Partial validity blends the
 * resampled color with the matte color. Nodes just outside the valid area
 * (negative validity) still need source places, extrapolated: they are the
 * corners of the cells the band crosses.
 *
 * Places are stored relative to a table origin (the middle of the placed
 * nodes' bounding box) and added back at the end, so the GPU can use the
 * same table in f32 without losing precision.
 */
export class GridMapper implements EwaReversePixelMapper {
  /**
   * @inheritDoc
   */
  readonly isConstantPartialDerivatives = false;

  /**
   * Node (0, 0) position.
   */
  readonly origin: readonly [number, number];

  /**
   * Node step `[sx, sy]`.
   */
  readonly step: readonly [number, number];

  /**
   * Node columns.
   */
  readonly columns: number;

  /**
   * Node rows.
   */
  readonly rows: number;

  /**
   * Interpolation between nodes.
   */
  readonly interpolation: GridInterpolation;

  /**
   * Prepared table.
   */
  private readonly prepared: GridMapperTable;

  /**
   * Prepared node numbers (prepared.nodes).
   */
  private readonly nodes: Float64Array;

  /**
   * 1 for cells whose 4 nodes have places, `(columns - 1) * (rows - 1)`.
   */
  private readonly cellPlaced: Uint8Array;

  /**
   * Cached values.
   */
  private readonly x0: number;
  private readonly y0: number;
  private readonly invSx: number;
  private readonly invSy: number;
  private readonly u0: number;
  private readonly v0: number;
  private readonly maxI: number;
  private readonly maxJ: number;
  private readonly rowStride: number;
  private readonly hasValidity: boolean;
  private readonly bicubic: boolean;

  /**
   * GridMapper constructor.
   *
   * @param options Table and interpolation.
   * @throws InvalidArgument for a bad origin, step, size, interpolation or
   * a non-finite (other than NaN place) value.
   * @throws InvalidArgumentsLength when places, derivatives or validity
   * don't have the length of the grid.
   */
  constructor(options: GridMapperOptions) {
    const {
      origin,
      columns,
      rows,
      places,
      derivatives,
      validity,
      interpolation = "bicubic",
    } = options;
    if (
      !origin ||
      origin.length !== 2 ||
      !Number.isFinite(origin[0]) ||
      !Number.isFinite(origin[1])
    ) {
      throw new InvalidArgument("GridMapper origin must be two finite numbers");
    }
    const step = checkStep(options.step ?? [], "GridMapper step");
    if (!Number.isInteger(columns) || !Number.isInteger(rows)) {
      throw new InvalidArgument(
        `GridMapper columns and rows must be integers, got ${columns} x ${rows}`
      );
    }
    if (columns < 2 || rows < 2) {
      throw new InvalidArgument(
        `GridMapper needs at least 2 x 2 nodes, got ${columns} x ${rows}`
      );
    }
    if (interpolation !== "bicubic" && interpolation !== "bilinear") {
      throw new InvalidArgument(
        `Unknown GridMapper interpolation "${String(interpolation)}"`
      );
    }
    const count = columns * rows;
    if (!places || places.length !== 2 * count) {
      throw new InvalidArgumentsLength(
        `GridMapper places must have 2 numbers per node (${2 * count}), got ${places ? places.length : 0}`
      );
    }
    if (derivatives && derivatives.length !== 4 * count) {
      throw new InvalidArgumentsLength(
        `GridMapper derivatives must have 4 numbers per node (${4 * count}), got ${derivatives.length}`
      );
    }
    if (validity && validity.length !== count) {
      throw new InvalidArgumentsLength(
        `GridMapper validity must have 1 number per node (${count}), got ${validity.length}`
      );
    }

    this.origin = [origin[0], origin[1]];
    this.step = step;
    this.columns = columns;
    this.rows = rows;
    this.interpolation = interpolation;

    // Placed flags and table origin.
    const placed = new Uint8Array(count);
    let minU = Infinity,
      maxU = -Infinity,
      minV = Infinity,
      maxV = -Infinity;
    for (let n = 0; n < count; n++) {
      const u = places[2 * n],
        v = places[2 * n + 1];
      if (Number.isNaN(u) || Number.isNaN(v)) {
        continue;
      }
      if (!Number.isFinite(u) || !Number.isFinite(v)) {
        throw new InvalidArgument(
          `GridMapper place of node ${n} is not finite (use NaN for no place)`
        );
      }
      placed[n] = 1;
      minU = Math.min(minU, u);
      maxU = Math.max(maxU, u);
      minV = Math.min(minV, v);
      maxV = Math.max(maxV, v);
    }
    const u0 = minU <= maxU ? (minU + maxU) / 2 : 0;
    const v0 = minV <= maxV ? (minV + maxV) / 2 : 0;

    const nodes = new Float64Array(count * GRID_NODE_STRIDE);
    for (let n = 0; n < count; n++) {
      const k = n * GRID_NODE_STRIDE;
      if (validity) {
        const w = validity[n];
        if (!Number.isFinite(w)) {
          throw new InvalidArgument(
            `GridMapper validity of node ${n} is not finite`
          );
        }
        nodes[k + 8] = w;
      }
      if (!placed[n]) {
        continue;
      }
      nodes[k + 9] = 1;
      nodes[k] = places[2 * n] - u0;
      nodes[k + 4] = places[2 * n + 1] - v0;
      if (derivatives) {
        const d = 4 * n;
        for (let c = 0; c < 4; c++) {
          if (!Number.isFinite(derivatives[d + c])) {
            throw new InvalidArgument(
              `GridMapper derivatives of node ${n} are not finite`
            );
          }
        }
        nodes[k + 1] = derivatives[d] * step[0];
        nodes[k + 2] = derivatives[d + 1] * step[1];
        nodes[k + 5] = derivatives[d + 2] * step[0];
        nodes[k + 6] = derivatives[d + 3] * step[1];
      }
    }

    // First derivatives by finite differences, then the cross derivatives.
    if (!derivatives) {
      for (let j = 0; j < rows; j++) {
        for (let i = 0; i < columns; i++) {
          const n = j * columns + i;
          if (!placed[n]) continue;
          const k = n * GRID_NODE_STRIDE;
          for (let c = 0; c <= 4; c += 4) {
            nodes[k + c + 1] = difference(
              nodes,
              placed,
              j * columns,
              1,
              c,
              i,
              columns
            );
            nodes[k + c + 2] = difference(
              nodes,
              placed,
              i,
              columns,
              c,
              j,
              rows
            );
          }
        }
      }
    }
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < columns; i++) {
        const n = j * columns + i;
        if (!placed[n]) continue;
        const k = n * GRID_NODE_STRIDE;
        for (let c = 0; c <= 4; c += 4) {
          nodes[k + c + 3] =
            (difference(nodes, placed, i, columns, c + 1, j, rows) +
              difference(nodes, placed, j * columns, 1, c + 2, i, columns)) /
            2;
        }
      }
    }

    const cellPlaced = new Uint8Array((columns - 1) * (rows - 1));
    for (let j = 0; j < rows - 1; j++) {
      for (let i = 0; i < columns - 1; i++) {
        const n = j * columns + i;
        cellPlaced[j * (columns - 1) + i] =
          placed[n] &
          placed[n + 1] &
          placed[n + columns] &
          placed[n + columns + 1];
      }
    }

    this.nodes = nodes;
    this.cellPlaced = cellPlaced;
    this.prepared = {
      origin: this.origin,
      step,
      columns,
      rows,
      placeOrigin: [u0, v0],
      interpolation,
      hasValidity: !!validity,
      nodes,
    };
    this.x0 = origin[0];
    this.y0 = origin[1];
    this.invSx = 1 / step[0];
    this.invSy = 1 / step[1];
    this.u0 = u0;
    this.v0 = v0;
    this.maxI = columns - 2;
    this.maxJ = rows - 2;
    this.rowStride = columns * GRID_NODE_STRIDE;
    this.hasValidity = !!validity;
    this.bicubic = interpolation === "bicubic";
  }

  /**
   * Builds a GridMapper that approximates another mapper over a viewport.
   * Samples `mapper` at the nodes: a node where `mapper.getValidity()` is
   * not above 0 (or the place is not finite) has no place. Node derivatives
   * come from `mapper.getPartialDerivatives()` when it is an
   * EwaReversePixelMapper whose derivatives are not constant (constant ones,
   * as Shepards' identity, may not be the true Jacobian), else they are
   * estimated by finite differences.
   *
   * The nodes are on multiples of the step, cover the viewport area (pixels
   * x1 .. x2 + 1, y1 .. y2 + 1) and one ring of nodes beyond it, so tables of
   * neighbouring tiles with the same step have identical places and
   * derivatives on their common edge.
   *
   * Without `step`, the step starts at the largest power of two not above
   * the viewport's larger side, and is halved until the error is at most
   * `maxError`. The error is checked at the quarters of every cell over the
   * viewport and of its edges (the points that are not nodes) inside the
   * viewport area: the distance between the table's place and the mapper's
   * place, in output pixels through the inverse of the table's local
   * Jacobian. A check point where only one of the table and `mapper` is
   * valid fails the step, so a viewport the edge of the mapper's valid area
   * crosses (such as a projection's horizon) can't be approximated within
   * maxError at any step and ends in the maxNodes error: give such tables
   * node validity yourself, or use the mapper itself there. Neighbouring
   * tiles may get different steps; their common edges then still agree
   * within about twice `maxError`.
   *
   * @param mapper Mapper to approximate.
   * @param viewport Output viewport to cover.
   * @param options Error, node limit, interpolation, fixed step.
   * @throws InvalidArgument when the error needs more than `maxNodes` nodes
   * (or a fixed step gives more), or for bad options.
   */
  static fromMapper(
    mapper: ReversePixelMapper,
    viewport: Viewport | ViewportLiteral,
    options: GridMapperFromMapperOptions = {}
  ): GridMapper {
    const vp =
      viewport instanceof Viewport ? viewport : Viewport.fromLiteral(viewport);
    const {
      maxError = 0.05,
      maxNodes = 65536,
      interpolation = "bicubic",
    } = options;
    if (!(maxError > 0)) {
      throw new InvalidArgument(
        `GridMapper.fromMapper() maxError must be > 0, got ${maxError}`
      );
    }
    if (!(maxNodes >= 4)) {
      throw new InvalidArgument(
        `GridMapper.fromMapper() maxNodes must be at least 4, got ${maxNodes}`
      );
    }
    const left = vp.x1,
      top = vp.y1,
      right = vp.x2 + 1,
      bottom = vp.y2 + 1;
    if (!(right > left && bottom > top)) {
      throw new InvalidArgument("GridMapper.fromMapper() viewport is empty");
    }
    const lattice = (sx: number, sy: number) => {
      const i0 = Math.floor(left / sx) - 1,
        j0 = Math.floor(top / sy) - 1,
        columns = Math.ceil(right / sx) + 2 - i0,
        rows = Math.ceil(bottom / sy) + 2 - j0;
      return { i0, j0, columns, rows };
    };

    if (options.step !== undefined) {
      const [sx, sy] = checkStep(
        typeof options.step === "number"
          ? [options.step, options.step]
          : options.step,
        "GridMapper.fromMapper() step"
      );
      const grid = lattice(sx, sy);
      if (grid.columns * grid.rows > maxNodes) {
        throw new InvalidArgument(
          `GridMapper.fromMapper(): step [${sx}, ${sy}] needs ${grid.columns * grid.rows} nodes, more than maxNodes ${maxNodes}`
        );
      }
      return sampleMapper(mapper, sx, sy, grid, interpolation);
    }

    let step = Math.pow(
      2,
      Math.floor(Math.log2(Math.max(right - left, bottom - top)))
    );
    let error = NaN;
    for (;;) {
      const grid = lattice(step, step);
      if (grid.columns * grid.rows > maxNodes) {
        throw new InvalidArgument(
          `GridMapper.fromMapper(): at step ${step * 2} ${error === Infinity ? "the valid area of the table differs from the mapper's" : `the error ${error.toPrecision(3)} px is above maxError ${maxError}`}, and step ${step} needs ${grid.columns * grid.rows} nodes, more than maxNodes ${maxNodes}`
        );
      }
      const result = sampleMapper(mapper, step, step, grid, interpolation);
      error = measureError(result, mapper, left, top, right, bottom, maxError);
      if (error <= maxError) {
        return result;
      }
      step /= 2;
    }
  }

  /**
   * Prepared table, the exact inputs of the interpolation.
   * @internal
   */
  get table(): GridMapperTable {
    return this.prepared;
  }

  /**
   * @inheritDoc
   */
  reverseMap(x: number, y: number): Point {
    const fx = (x - this.x0) * this.invSx,
      fy = (y - this.y0) * this.invSy;
    let i = Math.floor(fx),
      j = Math.floor(fy);
    if (i < 0) i = 0;
    else if (i > this.maxI) i = this.maxI;
    if (j < 0) j = 0;
    else if (j > this.maxJ) j = this.maxJ;
    const s = fx - i,
      t = fy - j,
      n = this.nodes,
      k00 = j * this.rowStride + i * GRID_NODE_STRIDE,
      k10 = k00 + GRID_NODE_STRIDE,
      k01 = k00 + this.rowStride,
      k11 = k01 + GRID_NODE_STRIDE;

    if (!this.bicubic) {
      const s1 = 1 - s,
        t1 = 1 - t;
      return [
        this.u0 +
          t1 * (s1 * n[k00] + s * n[k10]) +
          t * (s1 * n[k01] + s * n[k11]),
        this.v0 +
          t1 * (s1 * n[k00 + 4] + s * n[k10 + 4]) +
          t * (s1 * n[k01 + 4] + s * n[k11 + 4]),
      ];
    }

    const s2 = s * s,
      t2 = t * t,
      h1s = 3 * s2 - 2 * s2 * s,
      h0s = 1 - h1s,
      g0s = s2 * s - 2 * s2 + s,
      g1s = s2 * s - s2,
      h1t = 3 * t2 - 2 * t2 * t,
      h0t = 1 - h1t,
      g0t = t2 * t - 2 * t2 + t,
      g1t = t2 * t - t2;

    return [
      this.u0 +
        h0s *
          (n[k00] * h0t + n[k00 + 2] * g0t + n[k01] * h1t + n[k01 + 2] * g1t) +
        g0s *
          (n[k00 + 1] * h0t +
            n[k00 + 3] * g0t +
            n[k01 + 1] * h1t +
            n[k01 + 3] * g1t) +
        h1s *
          (n[k10] * h0t + n[k10 + 2] * g0t + n[k11] * h1t + n[k11 + 2] * g1t) +
        g1s *
          (n[k10 + 1] * h0t +
            n[k10 + 3] * g0t +
            n[k11 + 1] * h1t +
            n[k11 + 3] * g1t),
      this.v0 +
        h0s *
          (n[k00 + 4] * h0t +
            n[k00 + 6] * g0t +
            n[k01 + 4] * h1t +
            n[k01 + 6] * g1t) +
        g0s *
          (n[k00 + 5] * h0t +
            n[k00 + 7] * g0t +
            n[k01 + 5] * h1t +
            n[k01 + 7] * g1t) +
        h1s *
          (n[k10 + 4] * h0t +
            n[k10 + 6] * g0t +
            n[k11 + 4] * h1t +
            n[k11 + 6] * g1t) +
        g1s *
          (n[k10 + 5] * h0t +
            n[k10 + 7] * g0t +
            n[k11 + 5] * h1t +
            n[k11 + 7] * g1t),
    ];
  }

  /**
   * Returns 0 outside the grid and in cells with a node without a place;
   * else 1, or with node validity `clamp(0.5 + w / scaling, 0, 1)` for the
   * bilinear interpolation `w` of the cell's node validities.
   *
   * @param x
   * @param y
   * @param scaling
   */
  getValidity(x: number, y: number, scaling: number): number {
    const fx = (x - this.x0) * this.invSx,
      fy = (y - this.y0) * this.invSy;
    // Also false for NaN.
    if (!(fx >= 0 && fy >= 0 && fx <= this.maxI + 1 && fy <= this.maxJ + 1)) {
      return 0;
    }
    let i = Math.floor(fx),
      j = Math.floor(fy);
    if (i > this.maxI) i = this.maxI;
    if (j > this.maxJ) j = this.maxJ;
    if (!this.cellPlaced[j * (this.maxI + 1) + i]) {
      return 0;
    }
    if (!this.hasValidity) {
      return 1;
    }
    const s = fx - i,
      t = fy - j,
      n = this.nodes,
      k00 = j * this.rowStride + i * GRID_NODE_STRIDE + 8,
      k01 = k00 + this.rowStride,
      w =
        (1 - t) * ((1 - s) * n[k00] + s * n[k00 + GRID_NODE_STRIDE]) +
        t * ((1 - s) * n[k01] + s * n[k01 + GRID_NODE_STRIDE]),
      validity = 0.5 + w / scaling;
    return validity < 0 ? 0 : validity > 1 ? 1 : validity;
  }

  /**
   * Returns the analytic partial derivatives of the interpolated places.
   *
   * @param x
   * @param y
   */
  getPartialDerivatives(x: number, y: number): PartialDerivatives {
    const fx = (x - this.x0) * this.invSx,
      fy = (y - this.y0) * this.invSy;
    let i = Math.floor(fx),
      j = Math.floor(fy);
    if (i < 0) i = 0;
    else if (i > this.maxI) i = this.maxI;
    if (j < 0) j = 0;
    else if (j > this.maxJ) j = this.maxJ;
    const s = fx - i,
      t = fy - j,
      n = this.nodes,
      k00 = j * this.rowStride + i * GRID_NODE_STRIDE,
      k10 = k00 + GRID_NODE_STRIDE,
      k01 = k00 + this.rowStride,
      k11 = k01 + GRID_NODE_STRIDE,
      invSx = this.invSx,
      invSy = this.invSy;

    if (!this.bicubic) {
      const s1 = 1 - s,
        t1 = 1 - t;
      return [
        (t1 * (n[k10] - n[k00]) + t * (n[k11] - n[k01])) * invSx,
        (s1 * (n[k01] - n[k00]) + s * (n[k11] - n[k10])) * invSy,
        (t1 * (n[k10 + 4] - n[k00 + 4]) + t * (n[k11 + 4] - n[k01 + 4])) *
          invSx,
        (s1 * (n[k01 + 4] - n[k00 + 4]) + s * (n[k11 + 4] - n[k10 + 4])) *
          invSy,
      ];
    }

    const s2 = s * s,
      t2 = t * t,
      h1s = 3 * s2 - 2 * s2 * s,
      h0s = 1 - h1s,
      g0s = s2 * s - 2 * s2 + s,
      g1s = s2 * s - s2,
      h1t = 3 * t2 - 2 * t2 * t,
      h0t = 1 - h1t,
      g0t = t2 * t - 2 * t2 + t,
      g1t = t2 * t - t2,
      // Basis derivatives.
      dh1s = 6 * s - 6 * s2,
      dg0s = 3 * s2 - 4 * s + 1,
      dg1s = 3 * s2 - 2 * s,
      dh1t = 6 * t - 6 * t2,
      dg0t = 3 * t2 - 4 * t + 1,
      dg1t = 3 * t2 - 2 * t;

    // Columns of the cell along s, with the t basis applied.
    const cu0 =
        n[k00] * h0t + n[k00 + 2] * g0t + n[k01] * h1t + n[k01 + 2] * g1t,
      cus0 =
        n[k00 + 1] * h0t +
        n[k00 + 3] * g0t +
        n[k01 + 1] * h1t +
        n[k01 + 3] * g1t,
      cu1 = n[k10] * h0t + n[k10 + 2] * g0t + n[k11] * h1t + n[k11 + 2] * g1t,
      cus1 =
        n[k10 + 1] * h0t +
        n[k10 + 3] * g0t +
        n[k11 + 1] * h1t +
        n[k11 + 3] * g1t,
      cv0 =
        n[k00 + 4] * h0t +
        n[k00 + 6] * g0t +
        n[k01 + 4] * h1t +
        n[k01 + 6] * g1t,
      cvs0 =
        n[k00 + 5] * h0t +
        n[k00 + 7] * g0t +
        n[k01 + 5] * h1t +
        n[k01 + 7] * g1t,
      cv1 =
        n[k10 + 4] * h0t +
        n[k10 + 6] * g0t +
        n[k11 + 4] * h1t +
        n[k11 + 6] * g1t,
      cvs1 =
        n[k10 + 5] * h0t +
        n[k10 + 7] * g0t +
        n[k11 + 5] * h1t +
        n[k11 + 7] * g1t;
    // dh0s = -dh1s
    const dus = dh1s * (cu1 - cu0) + dg0s * cus0 + dg1s * cus1,
      dvs = dh1s * (cv1 - cv0) + dg0s * cvs0 + dg1s * cvs1;

    // Rows of the cell along t, with the s basis applied.
    const dut =
      dh1t *
        (h0s * (n[k01] - n[k00]) +
          g0s * (n[k01 + 1] - n[k00 + 1]) +
          h1s * (n[k11] - n[k10]) +
          g1s * (n[k11 + 1] - n[k10 + 1])) +
      dg0t *
        (h0s * n[k00 + 2] +
          g0s * n[k00 + 3] +
          h1s * n[k10 + 2] +
          g1s * n[k10 + 3]) +
      dg1t *
        (h0s * n[k01 + 2] +
          g0s * n[k01 + 3] +
          h1s * n[k11 + 2] +
          g1s * n[k11 + 3]);
    const dvt =
      dh1t *
        (h0s * (n[k01 + 4] - n[k00 + 4]) +
          g0s * (n[k01 + 5] - n[k00 + 5]) +
          h1s * (n[k11 + 4] - n[k10 + 4]) +
          g1s * (n[k11 + 5] - n[k10 + 5])) +
      dg0t *
        (h0s * n[k00 + 6] +
          g0s * n[k00 + 7] +
          h1s * n[k10 + 6] +
          g1s * n[k10 + 7]) +
      dg1t *
        (h0s * n[k01 + 6] +
          g0s * n[k01 + 7] +
          h1s * n[k11 + 6] +
          g1s * n[k11 + 7]);

    return [dus * invSx, dut * invSy, dvs * invSx, dvt * invSy];
  }
}

/**
 * Builds the table of `mapper` on given node lattice.
 */
function sampleMapper(
  mapper: ReversePixelMapper,
  sx: number,
  sy: number,
  grid: { i0: number; j0: number; columns: number; rows: number },
  interpolation: GridInterpolation
): GridMapper {
  const { i0, j0, columns, rows } = grid;
  const count = columns * rows;
  const places = new Float64Array(2 * count);
  const useDerivatives =
    isEwaReversePixelMapper(mapper) && !mapper.isConstantPartialDerivatives;
  const derivatives = useDerivatives ? new Float64Array(4 * count) : undefined;
  for (let j = 0; j < rows; j++) {
    const y = (j0 + j) * sy;
    for (let i = 0; i < columns; i++) {
      const x = (i0 + i) * sx,
        n = j * columns + i;
      let u = NaN,
        v = NaN;
      if (mapper.getValidity(x, y, 1) > 0) {
        [u, v] = mapper.reverseMap(x, y);
        if (!Number.isFinite(u) || !Number.isFinite(v)) {
          u = v = NaN;
        }
      }
      if (derivatives && !Number.isNaN(u)) {
        const d = (mapper as EwaReversePixelMapper).getPartialDerivatives(x, y);
        if (
          Number.isFinite(d[0]) &&
          Number.isFinite(d[1]) &&
          Number.isFinite(d[2]) &&
          Number.isFinite(d[3])
        ) {
          derivatives[4 * n] = d[0];
          derivatives[4 * n + 1] = d[1];
          derivatives[4 * n + 2] = d[2];
          derivatives[4 * n + 3] = d[3];
        } else {
          u = v = NaN;
        }
      }
      places[2 * n] = u;
      places[2 * n + 1] = v;
    }
  }
  return new GridMapper({
    origin: [i0 * sx, j0 * sy],
    step: [sx, sy],
    columns,
    rows,
    places,
    derivatives,
    interpolation,
  });
}

/**
 * Returns the largest error, in output pixels, of `grid` against `mapper` at
 * the quarter points of the cells over the area (stopping at the first above
 * `limit`), Infinity where only one of them is valid.
 */
function measureError(
  grid: GridMapper,
  mapper: ReversePixelMapper,
  left: number,
  top: number,
  right: number,
  bottom: number,
  limit: number
): number {
  const [x0, y0] = grid.origin,
    [sx, sy] = grid.step,
    qx = sx / 4,
    qy = sy / 4,
    // Quarter lattice indices of the cells overlapping the area.
    a0 = 4 * Math.floor((left - x0) / sx),
    a1 = 4 * Math.ceil((right - x0) / sx),
    b0 = 4 * Math.floor((top - y0) / sy),
    b1 = 4 * Math.ceil((bottom - y0) / sy);
  let max = 0;
  for (let b = b0; b <= b1; b++) {
    const y = y0 + b * qy;
    for (let a = a0; a <= a1; a++) {
      if (a % 4 === 0 && b % 4 === 0) continue;
      const x = x0 + a * qx;
      if (x < left || x > right || y < top || y > bottom) continue;
      // Where the table and the mapper disagree on validity, the table
      // shows matte for image or the other way round.
      const gridValid = grid.getValidity(x, y, 1) > 0;
      let u = NaN,
        v = NaN;
      if (mapper.getValidity(x, y, 1) > 0) {
        [u, v] = mapper.reverseMap(x, y);
      }
      if (gridValid !== (Number.isFinite(u) && Number.isFinite(v))) {
        return Infinity;
      }
      if (!gridValid) continue;
      const [gu, gv] = grid.reverseMap(x, y);
      const [dux, duy, dvx, dvy] = grid.getPartialDerivatives(x, y);
      const eu = u - gu,
        ev = v - gv,
        determinant = dux * dvy - duy * dvx,
        error =
          Math.hypot(dvy * eu - duy * ev, dux * ev - dvx * eu) /
          Math.abs(determinant);
      if (!(error <= limit)) {
        return Number.isNaN(error) ? Infinity : error;
      }
      if (error > max) max = error;
    }
  }
  return max;
}
