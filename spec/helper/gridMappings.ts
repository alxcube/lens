import type {
  EwaReversePixelMapper,
  PartialDerivatives,
  Point,
  ReversePixelMapper,
} from "../../src";

/**
 * Function mapping output (x, y) to source (u, v).
 */
export type MappingFunction = (x: number, y: number) => Point;

/**
 * Central difference step for numeric derivatives.
 */
const H = 1e-3;

/**
 * Partial derivatives of `f` by 4th order central differences (error about
 * 1e-12 for the smooth test mappings).
 */
export function numericDerivatives(
  f: MappingFunction,
  x: number,
  y: number
): PartialDerivatives {
  const d = (a: Point, b: Point, c: Point, e: Point, k: 0 | 1) =>
    (-a[k] + 8 * b[k] - 8 * c[k] + e[k]) / (12 * H);
  const x2 = f(x + 2 * H, y),
    x1 = f(x + H, y),
    xm1 = f(x - H, y),
    xm2 = f(x - 2 * H, y),
    y2 = f(x, y + 2 * H),
    y1 = f(x, y + H),
    ym1 = f(x, y - H),
    ym2 = f(x, y - 2 * H);
  return [
    d(x2, x1, xm1, xm2, 0),
    d(y2, y1, ym1, ym2, 0),
    d(x2, x1, xm1, xm2, 1),
    d(y2, y1, ym1, ym2, 1),
  ];
}

/**
 * Lambert azimuthal equal-area inverse (output pixels to longitude and
 * latitude, centre latitude 0.6), composed with a polynomial to source
 * pixels: a smooth, non-polynomial mapping like a map reprojection.
 */
export const lambertLike: MappingFunction = (x, y) => {
  const X = (x + 40) / 300,
    Y = (y - 100) / 300,
    rho = Math.hypot(X, Y),
    c = 2 * Math.asin(rho / 2),
    phi0 = 0.6,
    lat = Math.asin(
      Math.cos(c) * Math.sin(phi0) + (Y * Math.sin(c) * Math.cos(phi0)) / rho
    ),
    lon = Math.atan2(
      X * Math.sin(c),
      rho * Math.cos(phi0) * Math.cos(c) - Y * Math.sin(phi0) * Math.sin(c)
    );
  return [
    512 * (lon / 1.2 + 0.5) + 30 * lon * lon,
    512 * (0.5 - lat / 1.2) + 20 * lon * lat,
  ];
};

/**
 * Plain custom mapper of a mapping function, without derivatives.
 */
export class FunctionMapper implements ReversePixelMapper {
  constructor(
    readonly f: MappingFunction,
    private readonly validity: (x: number, y: number) => number = () => 1
  ) {}

  reverseMap(x: number, y: number): Point {
    return this.f(x, y);
  }

  getValidity(x: number, y: number): number {
    return this.validity(x, y);
  }
}

/**
 * EWA mapper of a mapping function, with numeric derivatives.
 */
export class EwaFunctionMapper
  extends FunctionMapper
  implements EwaReversePixelMapper
{
  readonly isConstantPartialDerivatives = false;

  getPartialDerivatives(x: number, y: number): PartialDerivatives {
    return numericDerivatives(this.f, x, y);
  }
}

/**
 * Places (and optionally exact derivatives) of `f` at the nodes of a grid.
 */
export function sampleGrid(
  f: MappingFunction,
  origin: [number, number],
  step: [number, number],
  columns: number,
  rows: number,
  derivatives?: (x: number, y: number) => PartialDerivatives
): { places: Float64Array; derivatives?: Float64Array } {
  const places = new Float64Array(2 * columns * rows);
  const ds = derivatives ? new Float64Array(4 * columns * rows) : undefined;
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < columns; i++) {
      const n = j * columns + i,
        x = origin[0] + i * step[0],
        y = origin[1] + j * step[1],
        [u, v] = f(x, y);
      places[2 * n] = u;
      places[2 * n + 1] = v;
      if (ds && derivatives) {
        ds.set(derivatives(x, y), 4 * n);
      }
    }
  }
  return { places, derivatives: ds };
}

/**
 * Deterministic pseudo-random numbers in [0, 1).
 */
export function random(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}
