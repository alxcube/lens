import { beforeEach, describe, expect, it } from "vitest";
import { CosineFactory } from "../../../src";
import type { WeightingFunction } from "../../../src";

describe("CosineFactory class", () => {
  let factory: CosineFactory;
  let fn: WeightingFunction;
  const support = 1;
  beforeEach(() => {
    factory = new CosineFactory();
    fn = factory.create(...([] as const));
  });

  describe("create() method", () => {
    it("should return a weighting function", () => {
      expect(fn).toBeTypeOf("function");
    });
  });

  describe("weighting function", () => {
    // Values from ImageMagick resize.c Cosine() at known points.
    it.each([
      [0, 1],
      [0.5, Math.SQRT1_2],
      [1, 0],
    ])("should return weight at %s", (x, expected) => {
      expect(fn(x, support, support)).toBeCloseTo(expected, 12);
    });
  });
});
