import { describe, expect, it } from "vitest";
import { type Color, CatromInterpolator } from "../../../src";
import { createTestImage, withEdgeVirtualPixels } from "./testImage";

/**
 * 4x4 image whose second row (y = 1) holds the given pixels; other rows are
 * gray. Catrom weights at y = 1 are [0, 1, 0, 0], so only that row counts.
 *
 * @param row
 */
function imageWithRow(row: Color[]) {
  const gray: Color = [50, 50, 50, 255];
  return createTestImage(4, 4, [
    ...[gray, gray, gray, gray],
    ...row,
    ...[gray, gray, gray, gray],
    ...[gray, gray, gray, gray],
  ]);
}

describe("CatromInterpolator class", () => {
  const interpolator = new CatromInterpolator();

  describe("interpolate() method", () => {
    it("should return exact pixel color at pixel centers", () => {
      const image = withEdgeVirtualPixels(
        imageWithRow([
          [10, 20, 30, 255],
          [40, 50, 60, 255],
          [70, 80, 90, 255],
          [100, 110, 120, 255],
        ])
      );
      expect(interpolator.interpolate(image, 1, 1)).toEqual([40, 50, 60, 255]);
      expect(interpolator.interpolate(image, 2, 1)).toEqual([70, 80, 90, 255]);
    });

    it("should interpolate the 4x4 neighbourhood with Catmull-Rom weights", () => {
      // Weights at 0.5: [-0.0625, 0.5625, 0.5625, -0.0625].
      const image = imageWithRow([
        [255, 0, 0, 255],
        [0, 0, 255, 255],
        [255, 0, 255, 255],
        [0, 0, 0, 255],
      ]);
      // r = -0.0625 * 255 + 0.5625 * 255 = 127.5
      // b = 1.125 * 255 = 286.875, clamped
      expect(interpolator.interpolate(image, 1.5, 1)).toEqual([
        128, 0, 255, 255,
      ]);
    });

    it("should clamp negative overshoot", () => {
      const image = imageWithRow([
        [255, 0, 0, 255],
        [0, 0, 0, 255],
        [0, 0, 0, 255],
        [255, 0, 0, 255],
      ]);
      // r = -2 * 0.0625 * 255 = -31.875
      expect(interpolator.interpolate(image, 1.5, 1)).toEqual([0, 0, 0, 255]);
    });

    it("should weight colors by alpha", () => {
      const image = imageWithRow([
        [0, 0, 0, 255],
        [0, 0, 0, 255],
        [200, 0, 0, 255],
        [200, 0, 0, 0],
      ]);
      // alpha weight sum = -0.0625 + 0.5625 + 0.5625 = 1.0625,
      // r = 0.5625 * 200 / 1.0625 = 105.88, alpha = 1.0625 * 255, clamped
      expect(interpolator.interpolate(image, 1.5, 1)).toEqual([106, 0, 0, 255]);
    });

    it("should read virtual pixels outside the image", () => {
      // At x = 0.5 the first column is virtual (x = -1): edge repeats x = 0.
      const image = withEdgeVirtualPixels(
        imageWithRow([
          [0, 0, 0, 255],
          [200, 0, 0, 255],
          [0, 0, 0, 255],
          [0, 0, 0, 255],
        ])
      );
      // r = 0.5625 * 200 - 0.0625 * 0 + ... = 112.5
      expect(interpolator.interpolate(image, 0.5, 1)).toEqual([113, 0, 0, 255]);
    });
  });
});
