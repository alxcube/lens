import { beforeEach, describe, expect, it } from "vitest";
import {
  BaseResampleFilter,
  BaseResampleFilterFactory,
} from "../../../new-src";
import type { ResampleFilterFactory } from "../../../new-src";
import { testServiceContainer } from "../../testServiceContainer";

describe("BaseResampleFilterFactory class", () => {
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
