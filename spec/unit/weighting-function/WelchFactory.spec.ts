import { beforeEach, describe, expect, it } from "vitest";
import { WelchFactory } from "../../../src";
import type { WeightingFunction } from "../../../src";

describe("WelchFactory class", () => {
  let factory: WelchFactory;
  let fn: WeightingFunction;
  const support = 1;
  beforeEach(() => {
    factory = new WelchFactory();
    fn = factory.create(...([] as const));
  });

  describe("create() method", () => {
    it("should return a weighting function", () => {
      expect(fn).toBeTypeOf("function");
    });
  });

  describe("weighting function", () => {
    // Values from ImageMagick resize.c Welch() at known points.
    it.each([
      [0, 1],
      [0.5, 0.75],
      [1, 0],
      [2, 0],
    ])("should return weight at %s", (x, expected) => {
      // + 0 turns -0 into 0
      expect(fn(x, support, support) + 0).toBe(expected);
    });
  });
});
