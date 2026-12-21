import { beforeEach, describe, expect, it } from "vitest";
import { HammingFactory } from "../../../src";
import type { WeightingFunction } from "../../../src";

describe("HammingFactory class", () => {
  let factory: HammingFactory;
  let fn: WeightingFunction;
  const support = 1;
  beforeEach(() => {
    factory = new HammingFactory();
    fn = factory.create(...([] as const));
  });

  describe("create() method", () => {
    it("should return a weighting function", () => {
      expect(fn).toBeTypeOf("function");
    });
  });

  describe("weighting function", () => {
    // Values from ImageMagick resize.c Hamming() at known points.
    it.each([
      [0, 1],
      [0.5, 0.54],
      [1, 0.08],
    ])("should return weight at %s", (x, expected) => {
      expect(fn(x, support, support)).toBeCloseTo(expected, 12);
    });
  });
});
