import { beforeEach, describe, expect, it } from "vitest";
import { GaussianFactory } from "../../../src";
import type { WeightingFunction } from "../../../src";

describe("GaussianFactory class", () => {
  let factory: GaussianFactory;
  let fn: WeightingFunction;
  const support = 2;
  beforeEach(() => {
    factory = new GaussianFactory();
    fn = factory.create(...([0.5] as const));
  });

  describe("create() method", () => {
    it("should return a weighting function", () => {
      expect(fn).toBeTypeOf("function");
    });
  });

  describe("weighting function", () => {
    // Values from ImageMagick resize.c Gaussian() at known points.
    it.each([
      [0, 1],
      [0.5, Math.exp(-0.5)],
      [1, Math.exp(-2)],
      [2, Math.exp(-8)],
    ])("should return weight at %s", (x, expected) => {
      expect(fn(x, support, support)).toBeCloseTo(expected, 12);
    });

    it("should use the given sigma", () => {
      const wide = factory.create(1);
      expect(wide(1, 2, 2)).toBeCloseTo(Math.exp(-0.5), 15);
    });
  });
});
