import { beforeEach, describe, expect, it } from "vitest";
import { BaseResampleFilterResolver, isResampleFilter } from "../../../new-src";
import type { ResampleFilterResolver } from "../../../new-src";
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

    it("should throw when given string which is not registered filter preset name", () => {
      expect(() => resolver.resolve("filter-that-is-not-registered")).toThrow();
    });
  });
});
