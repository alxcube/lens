import { describe, expect, it } from "vitest";
import { BilinearInterpolator } from "../../../src";
import {
  createTestImage,
  withEdgeVirtualPixels,
  withTransparentVirtualPixels,
} from "./testImage";

describe("BilinearInterpolator class", () => {
  const interpolator = new BilinearInterpolator();

  describe("interpolate() method", () => {
    const opaque = createTestImage(2, 2, [
      [0, 0, 0, 255],
      [100, 0, 0, 255],
      [0, 200, 0, 255],
      [100, 200, 40, 255],
    ]);

    it("should return exact pixel color at pixel centers", () => {
      const image = withEdgeVirtualPixels(opaque);
      expect(interpolator.interpolate(image, 0, 0)).toEqual([0, 0, 0, 255]);
      expect(interpolator.interpolate(image, 1, 0)).toEqual([100, 0, 0, 255]);
      expect(interpolator.interpolate(image, 0, 1)).toEqual([0, 200, 0, 255]);
    });

    it("should interpolate linearly between 2x2 neighbours", () => {
      expect(interpolator.interpolate(opaque, 0.5, 0.5)).toEqual([
        50, 100, 10, 255,
      ]);
      expect(interpolator.interpolate(opaque, 0.25, 0)).toEqual([
        25, 0, 0, 255,
      ]);
      // r: 0.75 * 100, g: 0.25 * 200, b: 0.75 * 0.25 * 40 = 7.5
      expect(interpolator.interpolate(opaque, 0.75, 0.25)).toEqual([
        75, 50, 8, 255,
      ]);
    });

    it("should weight colors by alpha", () => {
      const image = createTestImage(2, 2, [
        [255, 0, 0, 255],
        [0, 0, 255, 51],
        [0, 255, 0, 0],
        [0, 255, 0, 0],
      ]);
      // Transparent pixels don't add their color.
      expect(interpolator.interpolate(image, 0, 0.5)).toEqual([255, 0, 0, 128]);
      // gamma = 0.25 * 1 + 0.25 * 0.2 = 0.3
      // r = 0.25 * 255 / 0.3 = 212.5, b = 0.05 * 255 / 0.3 = 42.5,
      // alpha = (255 + 51) / 4 = 76.5
      expect(interpolator.interpolate(image, 0.5, 0.5)).toEqual([
        213, 0, 43, 77,
      ]);
    });

    it("should return transparent black when all neighbours are transparent", () => {
      const image = createTestImage(2, 2, [
        [255, 0, 0, 0],
        [0, 0, 255, 0],
        [0, 255, 0, 0],
        [0, 255, 0, 0],
      ]);
      expect(interpolator.interpolate(image, 0.5, 0.5)).toEqual([0, 0, 0, 0]);
    });

    it("should read virtual pixels outside the image", () => {
      expect(
        interpolator.interpolate(withEdgeVirtualPixels(opaque), 1.5, -0.5)
      ).toEqual([100, 0, 0, 255]);
      expect(
        interpolator.interpolate(withTransparentVirtualPixels(opaque), 1.5, 0)
      ).toEqual([100, 0, 0, 128]);
      expect(
        interpolator.interpolate(withTransparentVirtualPixels(opaque), -0.5, 0)
      ).toEqual([0, 0, 0, 128]);
    });
  });
});
