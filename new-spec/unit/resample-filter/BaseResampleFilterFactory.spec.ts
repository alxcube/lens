import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import {
  BaseResampleFilter,
  BaseResampleFilterFactory,
} from "../../../new-src";
import type { ResampleFilterFactory } from "../../../new-src";
import { testServiceContainer } from "../../testServiceContainer";

describe("BaseResampleFilterFactory class", () => {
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
  beforeEach(() => {
    factory = testServiceContainer.resolve("ResampleFilterFactory");
  });

  it("should be instance of BaseResampleFilterFactory", () => {
    expect(factory).toBeInstanceOf(BaseResampleFilterFactory);
  });

  describe("create() method", () => {
    it("should create instance of BaseResampleFilter", () => {
      expect(
        factory.create("CubicBC", [1, 1], "Box", [], 2, 1, 1)
      ).toBeInstanceOf(BaseResampleFilter);
    });
  });
});
