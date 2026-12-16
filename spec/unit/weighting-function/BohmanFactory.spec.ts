import { beforeEach, describe, expect, it } from "vitest";
import { BohmanFactory } from "../../../src";
import type { WeightingFunction } from "../../../src";

describe("BohmanFactory class", () => {
  let factory: BohmanFactory;
  let fn: WeightingFunction;
  const support = 1;
  beforeEach(() => {
    factory = new BohmanFactory();
    fn = factory.create(...([] as const));
  });

  describe("create() method", () => {
    it("should return a weighting function", () => {
      expect(fn).toBeTypeOf("function");
    });
  });

  describe("weighting function", () => {
    // Values from ImageMagick resize.c Bohman() at known points.
    it.each([
      [0, 1],
      [0.5, 1 / Math.PI],
      [1, 0],
    ])("should return weight at %s", (x, expected) => {
      expect(fn(x, support, support)).toBeCloseTo(expected, 12);
    });
  });
});
