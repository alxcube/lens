import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { BaseResampleFilter, BaseResampleFilterFactory } from "../../../src";
import type { ResampleFilter, ResampleFilterFactory } from "../../../src";
import { testServiceContainer } from "../../testServiceContainer";

describe("BaseResampleFilter class", () => {
  beforeAll(() => {
    testServiceContainer.backup();
    testServiceContainer.register("ResampleFilterFactory", (c) => {
      return new BaseResampleFilterFactory(
        c.resolve("WeightingFunctionFactoriesPool")
      );
    });
  });
  afterAll(() => {
    testServiceContainer.restore();
  });

  let factory: ResampleFilterFactory;
  let filter: ResampleFilter;
  beforeEach(() => {
    factory = testServiceContainer.resolve("ResampleFilterFactory");
    filter = factory.create("CubicBC", [3, 4], "Box", [], 2, 1, 1);
  });

  it("should be instance of BaseResampleFilter", () => {
    expect(filter).toBeInstanceOf(BaseResampleFilter);
  });

  describe("getWorkingSupport() method", () => {
    it("should return number", () => {
      expect(filter.getWorkingSupport()).toBeTypeOf("number");
    });
  });

  describe("getWeight() method", () => {
    it("should return number", () => {
      expect(filter.getWeight(10)).toBeTypeOf("number");
    });
  });

  describe("window function", () => {
    // B = 1, C = 0 cubic: 2/3 at 0, 1/6 at 1.
    const cubic = (x: number) =>
      testServiceContainer
        .resolve("WeightingFunctionFactoriesPool")
        .get("CubicBC")
        .create(1, 0)(x, 2, 2);

    // IM GetResizeFilterWeight() applies the window at x = 0 too.
    it("should apply the window at the centre", () => {
      const windowed = factory.create("Box", [], "CubicBC", [1, 0], 2, 0.5, 1);
      expect(windowed.getWeight(0)).toBe(cubic(0));
      expect(windowed.getWeight(2)).toBe(cubic(1));
    });

    it("should use |x|", () => {
      const windowed = factory.create("Box", [], "CubicBC", [1, 0], 2, 0.5, 1);
      expect(windowed.getWeight(-2)).toBe(windowed.getWeight(2));
    });

    it("should skip the window when the window support is below 1e-12", () => {
      const windowed = factory.create(
        "Box",
        [],
        "CubicBC",
        [1, 0],
        2,
        0.5,
        1,
        0
      );
      expect(windowed.getWeight(0)).toBe(1);
      expect(windowed.getWeight(1)).toBe(1);
    });
  });

  describe("blur", () => {
    it("should scale working support and weight argument", () => {
      const blurred = factory.create("CubicBC", [1, 0], "Box", [], 2, 1, 2);
      const plain = factory.create("CubicBC", [1, 0], "Box", [], 2, 1, 1);
      expect(blurred.getWorkingSupport()).toBe(4);
      expect(blurred.getWeight(1.5)).toBe(plain.getWeight(0.75));
    });

    // IM AcquireResizeFilter() clamps blur to at least MagickEpsilon (1e-12).
    it.each([0, -1, NaN, 1e-20])(
      "should clamp blur %s to 1e-12, as ImageMagick does",
      (blur) => {
        const clamped = factory.create("Box", [], "Box", [], 2, 1, blur);
        expect(clamped.getWorkingSupport()).toBe(2e-12);
        expect(clamped.getWeight(0)).toBe(1);
        expect(clamped.getWeight(1e-12)).toBe(1);
      }
    );
  });
});
