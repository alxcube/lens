import { beforeEach, describe, expect, it } from "vitest";
import { BaseResampleFilterResolver, isResampleFilter } from "../../../src";
import type { ResampleFilterResolver } from "../../../src";
import { testServiceContainer } from "../../testServiceContainer";

describe("BaseResampleFilterResolver", () => {
  let resolver: ResampleFilterResolver;
  beforeEach(() => {
    resolver = testServiceContainer.resolve("ResampleFilterResolver");
  });

  it("should be instance of BaseResampleFilterResolver", () => {
    expect(resolver).toBeInstanceOf(BaseResampleFilterResolver);
  });

  describe("resolve() method", () => {
    it("should return ResampleFilter when passed filter preset name", () => {
      expect(isResampleFilter(resolver.resolve("Robidoux"))).toBe(true);
    });

    it("should return ResampleFilter when passed FilterPreset", () => {
      expect(
        isResampleFilter(
          resolver.resolve({
            filterFunctionFactory: "CubicBC",
            filterFunctionFactoryArgs: [1, 3],
            windowFunctionFactory: "Box",
            windowFunctionFactoryArgs: [],
            support: 2,
            scale: 1,
            blur: 1,
          })
        )
      ).toBe(true);
    });

    it("should return same ResampleFilter if passed ResampleFilter", () => {
      const filter = testServiceContainer
        .resolve("ResampleFilterFactory")
        .create("Box", [], "Box", [], 2, 1, 1);
      expect(resolver.resolve(filter)).toBe(filter);
    });

    // IM AcquireResizeFilter(): scale = window first crossing / window support.
    it("should rescale the window when filterWindowSupport is overridden", () => {
      const preset = {
        filterFunctionFactory: "Box",
        filterFunctionFactoryArgs: [],
        windowFunctionFactory: "CubicBC",
        windowFunctionFactoryArgs: [1, 0],
        support: 2,
        scale: 0.5, // first crossing 1 / window support 2
      };
      const plain = resolver.resolve(preset);
      const wide = resolver.resolve(preset, { filterWindowSupport: 4 });
      expect(wide.getWorkingSupport()).toBe(2);
      // window(x * 1/4) == plain window((x/2) * 1/2)
      expect(wide.getWeight(2)).toBe(plain.getWeight(1));
      expect(wide.getWeight(4)).toBe(plain.getWeight(2));
      expect(
        resolver.resolve(preset, { filterWindowSupport: 2 }).getWeight(1)
      ).toBe(plain.getWeight(1));
    });

    it("should throw when given string which is not registered filter preset name", () => {
      expect(() => resolver.resolve("filter-that-is-not-registered")).toThrow();
    });
  });
});
