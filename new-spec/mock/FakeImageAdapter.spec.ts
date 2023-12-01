import { beforeEach, describe, expect, it } from "vitest";
import { isColor } from "../../new-src";
import type { Color } from "../../new-src";
import { createFakeImage } from "./FakeImage";
import type { FakeImage } from "./FakeImage";
import { createFakeImageAdapter, FakeImageAdapter } from "./FakeImageAdapter";

let image: FakeImage;
beforeEach(() => {
  image = createFakeImage(10, 20);
});

describe("createFakeImageAdapter() function", () => {
  it("should create FakeImageAdapter", () => {
    expect(createFakeImageAdapter(image)).toBeInstanceOf(FakeImageAdapter);
  });

  it("should accept 'averageColor' option", () => {
    const averageColor: Color = [255, 127, 63, 31];
    const adapter = createFakeImageAdapter(image, { averageColor });
    expect(adapter.getAverageColor()).toEqual(averageColor);
  });
});

describe("FakeImageAdapter class", () => {
  let adapter: FakeImageAdapter;
  beforeEach(() => {
    adapter = createFakeImageAdapter(image);
  });

  describe("getAverageColor() method", () => {
    it("should return Color", () => {
      expect(isColor(adapter.getAverageColor())).toBe(true);
    });
  });

  describe("getImagePixelColor() method", () => {
    it("should return color", () => {
      expect(isColor(adapter.getImagePixelColor())).toBe(true);
    });
  });

  describe("getResource() method", () => {
    it("should return promise of underlying FakeImage", async () => {
      expect(await adapter.getResource()).toBe(image);
    });
  });
});
