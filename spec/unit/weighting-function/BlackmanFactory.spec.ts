import { beforeEach, describe, expect, it } from "vitest";
import { BlackmanFactory } from "../../../src";
import type { WeightingFunction } from "../../../src";

describe("BlackmanFactory class", () => {
  let factory: BlackmanFactory;
  let fn: WeightingFunction;
  const support = 1;
  beforeEach(() => {
    factory = new BlackmanFactory();
    fn = factory.create(...([] as const));
  });

  describe("create() method", () => {
    it("should return a weighting function", () => {
      expect(fn).toBeTypeOf("function");
    });
  });

  describe("weighting function", () => {
    // Values from ImageMagick resize.c Blackman() at known points.
    it.each([
      [0, 1],
      [0.5, 0.34],
      [1, 0],
    ])("should return weight at %s", (x, expected) => {
      expect(fn(x, support, support)).toBeCloseTo(expected, 12);
    });
  });
});
