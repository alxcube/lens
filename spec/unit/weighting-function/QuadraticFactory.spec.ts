import { beforeEach, describe, expect, it } from "vitest";
import { QuadraticFactory } from "../../../src";
import type { WeightingFunction } from "../../../src";

describe("QuadraticFactory class", () => {
  let factory: QuadraticFactory;
  let fn: WeightingFunction;
  const support = 1.5;
  beforeEach(() => {
    factory = new QuadraticFactory();
    fn = factory.create(...([] as const));
  });

  describe("create() method", () => {
    it("should return a weighting function", () => {
      expect(fn).toBeTypeOf("function");
    });
  });

  describe("weighting function", () => {
    // Values from ImageMagick resize.c Quadratic() at known points.
    it.each([
      [0, 0.75],
      [0.5, 0.5],
      [1, 0.125],
      [1.5, 0],
      [2, 0],
    ])("should return weight at %s", (x, expected) => {
      // + 0 turns -0 into 0
      expect(fn(x, support, support) + 0).toBe(expected);
    });
  });
});
