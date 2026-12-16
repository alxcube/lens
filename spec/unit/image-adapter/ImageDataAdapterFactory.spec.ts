import { beforeEach, describe, expect, it } from "vitest";
import { ImageDataAdapter, ImageDataAdapterFactory } from "../../../src";

describe("ImageDataAdapterFactory class", () => {
  let factory: ImageDataAdapterFactory;
  beforeEach(() => {
    factory = new ImageDataAdapterFactory();
  });

  describe("match() method", () => {
    it("should return true for raw RGBA image data", () => {
      expect(
        factory.match({ width: 1, height: 1, data: new Uint8ClampedArray(4) })
      ).toBe(true);
      expect(
        factory.match({ width: 2, height: 1, data: Buffer.alloc(8) })
      ).toBe(true);
    });

    it("should return false for other resources", () => {
      expect(factory.match({ width: 1, height: 1 })).toBe(false);
      expect(
        factory.match({
          bitmap: { width: 1, height: 1, data: Buffer.alloc(4) },
        })
      ).toBe(false);
      expect(factory.match("image.png")).toBe(false);
    });
  });

  describe("create() method", () => {
    it("should create ImageDataAdapter with given resource", () => {
      const resource = { width: 1, height: 1, data: new Uint8Array(4) };
      const adapter = factory.create(resource);
      expect(adapter).toBeInstanceOf(ImageDataAdapter);
      expect(adapter.getResource()).toBe(resource);
    });
  });
});
