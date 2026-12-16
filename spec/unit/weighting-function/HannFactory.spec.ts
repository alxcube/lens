import { beforeEach, describe, expect, it } from "vitest";
import { HannFactory } from "../../../src";
import type { WeightingFunction } from "../../../src";

describe("HannFactory class", () => {
  let factory: HannFactory;
  let fn: WeightingFunction;
  const support = 1;
  beforeEach(() => {
    factory = new HannFactory();
    fn = factory.create(...([] as const));
  });

  describe("create() method", () => {
    it("should return a weighting function", () => {
      expect(fn).toBeTypeOf("function");
    });
  });

  describe("weighting function", () => {
    // Values from ImageMagick resize.c Hann() at known points.
    it.each([
      [0, 1],
      [0.5, 0.5],
      [1, 0],
    ])("should return weight at %s", (x, expected) => {
      expect(fn(x, support, support)).toBeCloseTo(expected, 12);
    });
  });
});
