import { describe, expect, it } from "vitest";
import { isResampleFilterPreset } from "../../../new-src";

describe("isResampleFilterPreset() function", () => {
  it("should return true if passed value implements ResampleFilterPreset interface and false otherwise", () => {
    const filterFunctionFactory = "Box";
    const filterFunctionFactoryArgs: number[] = [];
    const windowFunctionFactory = "Box";
    const windowFunctionFactoryArgs: number[] = [];
    const support = 2;
    const scale = 1;
    const blur = 1;

    expect(isResampleFilterPreset({ filterFunctionFactory })).toBe(false);
    expect(
      isResampleFilterPreset({ filterFunctionFactory, windowFunctionFactory })
    ).toBe(false);
    expect(isResampleFilterPreset({ support, scale, blur })).toBe(false);
    expect(
      isResampleFilterPreset({
        filterFunctionFactory,
        filterFunctionFactoryArgs,
        windowFunctionFactory,
        windowFunctionFactoryArgs,
        support,
        scale: "1",
        blur,
      })
    ).toBe(false);
    expect(
      isResampleFilterPreset({
        filterFunctionFactory,
        filterFunctionFactoryArgs,
        windowFunctionFactory,
        windowFunctionFactoryArgs,
        support,
        scale,
        blur,
      })
    ).toBe(true);
  });
});
