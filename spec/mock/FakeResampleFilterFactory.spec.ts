import { beforeEach, describe, expect, it } from "vitest";
import { FakeResampleFilter } from "./FakeResampleFilter";
import { FakeResampleFilterFactory } from "./FakeResampleFilterFactory";

describe("FakeResampleFilterFactory class", () => {
  let factory: FakeResampleFilterFactory;
  beforeEach(() => {
    factory = new FakeResampleFilterFactory();
  });

  describe("create() method", () => {
    it("should return FakeResampleFilter instance", () => {
      expect(factory.create("Box", [], "Box", [], 2, 1, 1)).toBeInstanceOf(
        FakeResampleFilter
      );
    });
  });
});
