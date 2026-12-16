import { describe, expect, it } from "vitest";
import { BlendInterpolator } from "../../../src";
import { createTestImage, withTransparentVirtualPixels } from "./testImage";

describe("BlendInterpolator class", () => {
  const interpolator = new BlendInterpolator();
  const image = createTestImage(2, 2, [
    [0, 0, 0, 255],
    [100, 0, 0, 255],
    [0, 200, 0, 255],
    [100, 200, 40, 255],
  ]);

  describe("interpolate() method", () => {
    it("should take the nearest pixel when fractions are <= 0.25 or >= 0.75", () => {
      expect(interpolator.interpolate(image, 0.1, 0.1)).toEqual([0, 0, 0, 255]);
      expect(interpolator.interpolate(image, 0.25, 0.25)).toEqual([
        0, 0, 0, 255,
      ]);
      expect(interpolator.interpolate(image, 0.8, 0.1)).toEqual([
        100, 0, 0, 255,
      ]);
      expect(interpolator.interpolate(image, 0.75, 0.75)).toEqual([
        100, 200, 40, 255,
      ]);
    });

    it("should blend two pixels when one fraction is between 0.25 and 0.75", () => {
      expect(interpolator.interpolate(image, 0.5, 0.1)).toEqual([
        50, 0, 0, 255,
      ]);
      expect(interpolator.interpolate(image, 0.1, 0.5)).toEqual([
        0, 100, 0, 255,
      ]);
    });

    it("should blend four pixels when both fractions are between 0.25 and 0.75", () => {
      expect(interpolator.interpolate(image, 0.5, 0.5)).toEqual([
        50, 100, 10, 255,
      ]);
    });

    it("should weight colors by alpha", () => {
      const image = createTestImage(2, 2, [
        [255, 0, 0, 255],
        [0, 0, 255, 51],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
      ]);
      // r = 255 / 1.2 = 212.5, b = 0.2 * 255 / 1.2 = 42.5,
      // alpha = (255 + 51) / 2
      expect(interpolator.interpolate(image, 0.5, 0)).toEqual([
        213, 0, 43, 153,
      ]);
    });

    it("should read virtual pixels outside the image", () => {
      expect(
        interpolator.interpolate(withTransparentVirtualPixels(image), 1.5, 0.1)
      ).toEqual([100, 0, 0, 128]);
    });
  });
});
