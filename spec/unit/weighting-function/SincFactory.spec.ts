import { beforeEach, describe, expect, it } from "vitest";
import { SincFactory } from "../../../src";
import type { WeightingFunction } from "../../../src";

describe("SincFactory class", () => {
  let factory: SincFactory;
  let fn: WeightingFunction;
  const support = 4;
  beforeEach(() => {
    factory = new SincFactory();
    fn = factory.create(...([] as const));
  });

  describe("create() method", () => {
    it("should return a weighting function", () => {
      expect(fn).toBeTypeOf("function");
    });
  });

  describe("weighting function", () => {
    // Values from ImageMagick resize.c Sinc() at known points.
    it.each([
      [0, 1],
      [0.5, 2 / Math.PI],
      [1, 0],
      [4, 0],
      [4.5, 1 / (4.5 * Math.PI)],
    ])("should return weight at %s", (x, expected) => {
      expect(fn(x, support, support)).toBeCloseTo(expected, 12);
    });
  });
});
