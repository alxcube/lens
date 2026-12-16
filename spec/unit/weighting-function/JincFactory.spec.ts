import { beforeEach, describe, expect, it } from "vitest";
import { JincFactory } from "../../../src";
import type { WeightingFunction } from "../../../src";

describe("JincFactory class", () => {
  let factory: JincFactory;
  let fn: WeightingFunction;
  const support = 3.238315484166236;
  beforeEach(() => {
    factory = new JincFactory();
    fn = factory.create(...([] as const));
  });

  describe("create() method", () => {
    it("should return a weighting function", () => {
      expect(fn).toBeTypeOf("function");
    });
  });

  describe("weighting function", () => {
    // Values from ImageMagick resize.c Jinc() at known points.
    it.each([
      [0, Math.PI / 2],
      [0.5, 0.566824088905874 / 0.5],
      [1.2196698912665045, 0],
      [3.238315484166236, 0],
    ])("should return weight at %s", (x, expected) => {
      expect(fn(x, support, support)).toBeCloseTo(expected, 10);
    });
  });
});
