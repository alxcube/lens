import { beforeEach, describe, expect, it } from "vitest";
import { FakeReversePixelMapper } from "./FakeReversePixelMapper";
import { FakeReversePixelMapperFactory } from "./FakeReversePixelMapperFactory";

describe("FakeReversePixelMapperFactory class", () => {
  let factory: FakeReversePixelMapperFactory;
  beforeEach(() => {
    factory = new FakeReversePixelMapperFactory();
  });

  describe("create() method", () => {
    it("should create FakeReversePixelMapper instance", () => {
      expect(factory.create()).toBeInstanceOf(FakeReversePixelMapper);
    });
  });
});
