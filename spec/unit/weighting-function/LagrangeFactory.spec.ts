import { beforeEach, describe, expect, it } from "vitest";
import { LagrangeFactory } from "../../../src";
import type { WeightingFunction } from "../../../src";

describe("LagrangeFactory class", () => {
  let factory: LagrangeFactory;
  let fn: WeightingFunction;
  const support = 2;
  beforeEach(() => {
    factory = new LagrangeFactory();
    fn = factory.create(...([] as const));
  });

  describe("create() method", () => {
    it("should return a weighting function", () => {
      expect(fn).toBeTypeOf("function");
    });
  });

  describe("weighting function", () => {
    // Values from ImageMagick resize.c Lagrange() at known points.
    it.each([
      [0, 1],
      [0.5, 0.5625],
      [1, 0],
      [1.5, -0.0625],
      [2, 0],
      [2.5, 0],
    ])("should return weight at %s", (x, expected) => {
      // + 0 turns -0 into 0
      expect(fn(x, support, support) + 0).toBe(expected);
    });

    it("should take its order from the window support", () => {
      // windowSupport 1 -> order 2, a linear (triangle) interpolator.
      expect(fn(0.25, 1, 1)).toBe(0.75);
      expect(fn(0.25, 2, 1)).toBe(0.75);
    });
  });
});
