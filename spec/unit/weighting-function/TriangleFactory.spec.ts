import { beforeEach, describe, expect, it } from "vitest";
import { TriangleFactory } from "../../../src";
import type { WeightingFunction } from "../../../src";

describe("TriangleFactory class", () => {
  let factory: TriangleFactory;
  let fn: WeightingFunction;
  const support = 1;
  beforeEach(() => {
    factory = new TriangleFactory();
    fn = factory.create(...([] as const));
  });

  describe("create() method", () => {
    it("should return a weighting function", () => {
      expect(fn).toBeTypeOf("function");
    });
  });

  describe("weighting function", () => {
    // Values from ImageMagick resize.c Triangle() at known points.
    it.each([
      [0, 1],
      [0.25, 0.75],
      [0.5, 0.5],
      [1, 0],
      [1.5, 0],
    ])("should return weight at %s", (x, expected) => {
      // + 0 turns -0 into 0
      expect(fn(x, support, support) + 0).toBe(expected);
    });
  });
});
