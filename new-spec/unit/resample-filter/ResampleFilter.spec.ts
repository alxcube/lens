import { describe, expect, it } from "vitest";
import { isResampleFilter } from "../../../new-src";

describe("isResampleFilter() function", () => {
  it("should return true if given argument implements ResampleFilter interface and false otherwise", () => {
    expect(isResampleFilter(undefined)).toBe(false);
    const candidate: { [key: string]: unknown } = {};
    expect(isResampleFilter(candidate)).toBe(false);
    candidate.getWeight = () => 1;
    expect(isResampleFilter(candidate)).toBe(false);
    candidate.getWorkingSupport = () => 1;
    expect(isResampleFilter(candidate)).toBe(true);
  });
});
