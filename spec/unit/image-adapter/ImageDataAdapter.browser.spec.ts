import { describe, expect, it } from "vitest";
import {
  CanvasFactory,
  distort,
  ImageDataAdapter,
  ImageDataAdapterFactory,
  serviceContainer,
  Viewport,
} from "../../../src";

describe("ImageDataAdapter class with browser ImageData", () => {
  it("should read and write ImageData pixels", () => {
    const imageData = new ImageData(2, 1);
    const adapter = new ImageDataAdapter(imageData);
    adapter.setPixelColor(1, 0, [1, 2, 3, 4]);
    expect(adapter.getPixelColor(1, 0)).toEqual([1, 2, 3, 4]);
    expect(Array.from(imageData.data.slice(4))).toEqual([1, 2, 3, 4]);
  });

  it("should create ImageData for blank and scaled images", () => {
    const adapter = new ImageDataAdapter(new ImageData(4, 4));
    expect(
      adapter.getBlank(new Viewport(0, 0, 2, 2)).getResource()
    ).toBeInstanceOf(ImageData);
    expect(adapter.scale(0.5).getResource()).toBeInstanceOf(ImageData);
  });

  it("should be matched by ImageDataAdapterFactory, but not by CanvasFactory", () => {
    const imageData = new ImageData(1, 1);
    expect(new ImageDataAdapterFactory().match(imageData)).toBe(true);
    expect(new CanvasFactory().match(imageData)).toBe(false);
  });

  it("should not match canvases and images", () => {
    const factory = new ImageDataAdapterFactory();
    expect(factory.match(new OffscreenCanvas(1, 1))).toBe(false);
    expect(factory.match(document.createElement("canvas"))).toBe(false);
    expect(factory.match(new Image(1, 1))).toBe(false);
  });

  it("should resolve canvas to Canvas adapter and ImageData to ImageDataAdapter", () => {
    const resolver = serviceContainer.resolve("ImageAdapterResolver");
    expect(resolver.resolve(new OffscreenCanvas(1, 1))).not.toBeInstanceOf(
      ImageDataAdapter
    );
    expect(resolver.resolve(new ImageData(1, 1))).toBeInstanceOf(
      ImageDataAdapter
    );
  });

  it("should distort ImageData and return ImageData", async () => {
    const result = await distort(new ImageData(8, 8), "Arc", [90]);
    expect(result.image.getResource()).toBeInstanceOf(ImageData);
  });
});
