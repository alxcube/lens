import { beforeEach, describe, expect, it } from "vitest";
import { isResampleFilter } from "../../new-src";
import { FakeResampleFilter } from "./FakeResampleFilter";

describe("FakeResampleFilter class", () => {
  let filter: FakeResampleFilter;
  const blur = 1;
  const support = 2;
  beforeEach(() => {
    filter = new FakeResampleFilter(support, blur);
  });

  it("should be ResampleFilter", () => {
    expect(isResampleFilter(filter)).toBe(true);
  });

  describe("getWeight() method", () => {
    it("should return 1", () => {
      expect(filter.getWeight()).toBe(1);
    });
  });

  describe("getWorkingSupport() method", () => {
    it("should return support * blur", () => {
      expect(filter.getWorkingSupport()).toBe(support * blur);
    });
  });
});
