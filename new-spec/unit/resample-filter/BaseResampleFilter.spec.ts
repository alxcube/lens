import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import {
  BaseResampleFilter,
  BaseResampleFilterFactory,
} from "../../../new-src";
import type { ResampleFilter, ResampleFilterFactory } from "../../../new-src";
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
});
