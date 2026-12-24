import { describe, expect, it } from "vitest";
import {
  Distortion,
  Polynomial,
  serviceContainer,
  Shepards,
  Viewport,
} from "../../../src";
import {
  findMapperSnippet,
  mapperSnippets,
  normalisePolynomial,
  POLYNOMIAL_TERMS,
  polynomialSnippet,
  shepardsSnippet,
} from "../../../src/gpu/internal";

const viewport = new Viewport(0, 0, 63, 47);
const context = { viewport, scaling: 1 };

const PERSPECTIVE_POINTS = [
  0, 0, 5, 3, 63, 0, 58, 8, 0, 47, 3, 44, 63, 47, 60, 40,
];

/**
 * Arguments of every Distortion name.
 */
const ARGS: Record<Distortion, number[]> = {
  [Distortion.AFFINE]: [0, 0, 5, 3, 63, 0, 60, 10, 0, 47, 8, 40],
  [Distortion.AFFINE_PROJECTION]: [1, 0, 0, 1, 0, 0],
  [Distortion.PERSPECTIVE]: PERSPECTIVE_POINTS,
  [Distortion.PERSPECTIVE_PROJECTION]: [1, 0, 0, 0, 1, 0, 0.001, 0],
  [Distortion.ARC]: [60],
  [Distortion.POLYNOMIAL]: [1, 0, 0, 5, 3, 63, 0, 60, 10, 0, 47, 8, 40],
  [Distortion.SCALE_ROTATE_TRANSLATE]: [1, 30],
  [Distortion.SRT]: [1, 30],
  [Distortion.RIGID_AFFINE]: [10, 10, 15, 12, 50, 40, 52, 47],
  [Distortion.BILINEAR_FORWARD]: PERSPECTIVE_POINTS,
  [Distortion.BILINEAR_REVERSE]: PERSPECTIVE_POINTS,
  [Distortion.BARREL]: [0.2, 0, 0],
  [Distortion.BARREL_INVERSE]: [0.2, 0, 0],
  [Distortion.POLAR]: [0],
  [Distortion.DE_POLAR]: [0],
  [Distortion.CYLINDER_TO_PLANE]: [90],
  [Distortion.PLANE_TO_CYLINDER]: [90],
  [Distortion.SHEPARDS]: [10, 10, 15, 12, 50, 40, 45, 35],
};

/**
 * Evaluates the polynomial of given coefficients (POLYNOMIAL_TERMS order).
 *
 * @param coefficients
 * @param x
 * @param y
 */
function evaluate(coefficients: number[], x: number, y: number): number {
  return coefficients.reduce(
    (sum, c, k) =>
      sum +
      c *
        Math.pow(x, POLYNOMIAL_TERMS[k][0]) *
        Math.pow(y, POLYNOMIAL_TERMS[k][1]),
    0
  );
}

describe("mapperSnippets", () => {
  it("should implement the mapper of every built-in distortion", () => {
    const resolver = serviceContainer.resolve("ReversePixelMapperResolver");
    for (const name of Object.values(Distortion)) {
      const mapper = resolver.resolve(name, ARGS[name] as never, viewport);
      const snippet = findMapperSnippet(mapper);
      expect(snippet, name).toBeDefined();
      const program = snippet!.compile(mapper);
      expect(program.code).toContain("fn lens_reverse_map(p: vec2f) -> vec2f");
      expect(program.code).toContain(
        "fn lens_validity(p: vec2f, scaling: f32) -> f32"
      );
      const coefficients = program.coefficients(context);
      expect(coefficients.length).toBeGreaterThan(0);
      expect(Array.from(coefficients).every(Number.isFinite), name).toBe(true);
    }
  });

  it("should have unique names", () => {
    const names = mapperSnippets.map((snippet) => snippet.name);
    expect(new Set(names).size).toBe(names.length);
  });
});

describe("normalisePolynomial() function", () => {
  it("should give the same polynomial in normalised coordinates", () => {
    // Every term of a quintic, with x, y around 1000.
    const coefficients = POLYNOMIAL_TERMS.map(
      (_, k) => ((k % 3) - 1) * Math.pow(10, -2 * Math.floor(Math.sqrt(k)))
    );
    const cx = 1024;
    const cy = 768;
    const s = 512;
    const normalised = normalisePolynomial(coefficients, cx, cy, s);
    for (const [x, y] of [
      [cx, cy],
      [600, 300],
      [1500, 1200],
      [1024.5, 2],
    ]) {
      const expected = evaluate(coefficients, x, y);
      expect(evaluate(normalised, (x - cx) / s, (y - cy) / s)).toBeCloseTo(
        expected,
        Math.max(0, 6 - Math.ceil(Math.log10(Math.abs(expected) + 1)))
      );
    }
  });

  it("should keep the order 1.5 layout", () => {
    // 1 + 2x + 3y + 4xy
    expect(normalisePolynomial([1, 2, 3, 4], 10, 20, 2)).toEqual([
      1 + 20 + 60 + 800,
      4 + 160,
      6 + 80,
      16,
    ]);
  });
});

describe("polynomialSnippet", () => {
  it("should compile one program per number of terms", () => {
    const cubic = new Polynomial([3, 10, ...Array(20).fill(0.5)]);
    const bilinear = new Polynomial([1.5, 4, ...Array(8).fill(0.5)]);
    expect(polynomialSnippet.compile(cubic).key).toBe("polynomial-10");
    expect(polynomialSnippet.compile(bilinear).key).toBe("polynomial-4");
  });

  it("should centre on the output and scale by a power of two", () => {
    const mapper = new Polynomial([1, 3, 1, 2, 3, 4, 5, 6]);
    const coefficients = polynomialSnippet.compile(mapper).coefficients({
      viewport: new Viewport(100, 50, 299, 149),
      scaling: 1,
    });
    // Centre (200, 100), half extent 100 -> s = 128.
    expect(Array.from(coefficients).slice(0, 3)).toEqual([200, 100, 1 / 128]);
    // u = 1 + 2x + 3y at the centre, then 2s, 3s.
    expect(Array.from(coefficients).slice(3, 6)).toEqual([
      1 + 400 + 300,
      256,
      384,
    ]);
    expect(Array.from(coefficients).slice(6)).toEqual([
      4 + 1000 + 600,
      640,
      768,
    ]);
  });
});

describe("shepardsSnippet", () => {
  it("should give the count, power / 2 and per point position and displacement", () => {
    const mapper = new Shepards([10, 11, 15, 12, 50, 40, 45, 35], 3);
    expect(shepardsSnippet.compile(mapper).coefficients(context)).toEqual([
      2, 1.5, 15, 12, -5, -1, 45, 35, 5, 5,
    ]);
  });
});
