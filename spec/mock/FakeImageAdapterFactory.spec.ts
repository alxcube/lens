import { beforeEach, describe, expect, it } from "vitest";
import { createFakeImage } from "./FakeImage";
import type { FakeImage } from "./FakeImage";
import { FakeImageAdapter } from "./FakeImageAdapter";
import { FakeImageAdapterFactory } from "./FakeImageAdapterFactory";

describe("FakeImageAdapterFactory class", () => {
  let image: FakeImage;
  let factory: FakeImageAdapterFactory;

  beforeEach(() => {
    image = createFakeImage(10, 10);
    factory = new FakeImageAdapterFactory();
  });

  describe("match() method", () => {
    it("should return true when passed FakeImage", () => {
      expect(factory.match(image)).toBe(true);
    });
  });

  describe("create() method", () => {
    it("should accept FakeImage and return FakeImageAdapter instance", () => {
      expect(factory.create(image)).toBeInstanceOf(FakeImageAdapter);
    });
  });
});
