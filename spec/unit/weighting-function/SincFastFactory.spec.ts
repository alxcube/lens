import { beforeEach, describe, expect, it } from "vitest";
import { SincFastFactory } from "../../../src";
import type { WeightingFunction } from "../../../src";

describe("SincFastFactory class", () => {
  let factory: SincFastFactory;
  let fn: WeightingFunction;
  const support = 4;
  beforeEach(() => {
    factory = new SincFastFactory();
    fn = factory.create(...([] as const));
  });

  describe("create() method", () => {
    it("should return a weighting function", () => {
      expect(fn).toBeTypeOf("function");
    });
  });

  describe("weighting function", () => {
    // Values from ImageMagick resize.c SincFast() at known points.
    it.each([
      [0, 1],
      [0.5, 2 / Math.PI],
      [1, 0],
      [2, 0],
      [3, 0],
      [4, 0],
      [4.5, 1 / (4.5 * Math.PI)],
    ])("should return weight at %s", (x, expected) => {
      expect(fn(x, support, support)).toBeCloseTo(expected, 7);
    });

    it("should stay within 2.2e-8 relative error of sin(pi x)/(pi x) on [0, 4]", () => {
      for (let x = 0.01; x < 4; x += 0.0137) {
        const exact = Math.sin(Math.PI * x) / (Math.PI * x);
        expect(Math.abs(fn(x, 4, 4) - exact)).toBeLessThanOrEqual(
          2.2e-8 * Math.abs(exact) + 1e-15
        );
      }
    });
  });
});
