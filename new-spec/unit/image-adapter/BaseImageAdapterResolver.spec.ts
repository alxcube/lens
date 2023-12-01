import { beforeEach, describe, expect, it } from "vitest";
import { isImageAdapter } from "../../../new-src";
import type { ImageAdapterResolver } from "../../../new-src";
import { createFakeImage } from "../../mock/FakeImage";
import type { FakeImage } from "../../mock/FakeImage";
import { testServiceContainer } from "../../testServiceContainer";

describe("BaseImageAdapterResolver class", () => {
  let image: FakeImage;
  let resolver: ImageAdapterResolver;
  beforeEach(() => {
    image = createFakeImage(10, 10);
    resolver = testServiceContainer.resolve("ImageAdapterResolver");
  });

  describe("resolve() method", () => {
    it("should take resource and return image adapter for that resource", async () => {
      const adapter = resolver.resolve(image);
      expect(isImageAdapter(adapter)).toBe(true);
      expect(await adapter.getResource()).toBe(image);
    });

    it("should throw TypeError when no matching adapter was found", () => {
      expect(() => resolver.resolve(null)).toThrow(TypeError);
    });
  });
});
