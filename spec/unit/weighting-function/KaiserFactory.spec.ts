import { beforeEach, describe, expect, it } from "vitest";
import { KaiserFactory } from "../../../src";
import type { WeightingFunction } from "../../../src";

describe("KaiserFactory class", () => {
  let factory: KaiserFactory;
  let fn: WeightingFunction;
  const support = 1;
  beforeEach(() => {
    factory = new KaiserFactory();
    fn = factory.create(...([6.5] as const));
  });

  describe("create() method", () => {
    it("should return a weighting function", () => {
      expect(fn).toBeTypeOf("function");
    });
  });

  describe("weighting function", () => {
    // Values from ImageMagick resize.c Kaiser() at known points.
    it.each([
      [0, 1],
      [1, 1 / 106.2928582439956],
    ])("should return weight at %s", (x, expected) => {
      expect(fn(x, support, support)).toBeCloseTo(expected, 12);
    });

    it("should follow I0(beta * sqrt(1 - x^2)) / I0(beta)", () => {
      // I0(6.5 * sqrt(0.75)) / I0(6.5), via the I0 series
      let sum = 0;
      let term = 1;
      const y = 6.5 * Math.sqrt(0.75);
      for (let k = 1; term > 1e-20; k++) {
        sum += term;
        term *= (y * y) / 4 / (k * k);
      }
      expect(fn(0.5, 1, 1)).toBeCloseTo(sum / 106.2928582439956, 10);
    });
  });
});
