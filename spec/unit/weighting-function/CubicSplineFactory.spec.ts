import { beforeEach, describe, expect, it } from "vitest";
import { CubicSplineFactory } from "../../../src";
import type { WeightingFunction } from "../../../src";

describe("CubicSplineFactory class", () => {
  let factory: CubicSplineFactory;
  let fn: WeightingFunction;
  const support = 2;
  beforeEach(() => {
    factory = new CubicSplineFactory();
    fn = factory.create(...([] as const));
  });

  describe("create() method", () => {
    it("should return a weighting function", () => {
      expect(fn).toBeTypeOf("function");
    });
  });

  describe("weighting function", () => {
    // Values from ImageMagick resize.c CubicSpline() at known points.
    it.each([
      [0, 1],
      [0.5, 0.575],
      [1, 0],
      [2, 0],
      [2.5, 0],
    ])("should return weight at %s", (x, expected) => {
      // + 0 turns -0 into 0
      expect(fn(x, support, support) + 0).toBe(expected);
    });

    it("should pick 3 and 4 lobes by support", () => {
      expect(fn(0, 3, 3)).toBe(1);
      expect(fn(2.5, 3, 3)).toBe(
        ((1.0 / 11.0) * 0.5 - 45.0 / 209.0) * 0.5 * 0.5 + (26.0 / 209.0) * 0.5
      );
      expect(fn(3, 3, 3)).toBe(0);
      expect(fn(3.5, 4, 4)).toBeCloseTo(-0.00528169014084507, 15);
      expect(fn(4, 4, 4)).toBe(0);
    });
  });
});
