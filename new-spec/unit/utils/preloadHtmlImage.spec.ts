import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { preloadHtmlImage } from "../../../new-src/utils";
import { createFakeImage, mockImage, restoreImage } from "../../mock/FakeImage";

describe("preloadHtmlImage() function", () => {
  beforeEach(() => {
    mockImage();
  });

  afterEach(() => {
    restoreImage();
  });

  it("should return preloaded image", async () => {
    const url = "https://fake.image";
    const image = await preloadHtmlImage(url);
    expect(image.width).not.toBe(0);
    expect(image.height).not.toBe(0);
    expect(image.complete).toBe(true);
    expect(image.src).toBe(url);
  });

  it("should preload provided image", async () => {
    const providedImage = createFakeImage(0, 0, {
      widthAfterLoad: 640,
      heightAfterLoad: 480,
    }) as unknown as HTMLImageElement;
    const url = "test/url";
    const image = await preloadHtmlImage(url, providedImage);
    expect(image).toBe(providedImage);
    expect(image.src).toBe(url);
  });
});
