import { describe, expect, it } from "vitest";
import { type Color, SplineInterpolator } from "../../../src";
import { createTestImage, withTransparentVirtualPixels } from "./testImage";

/**
 * 4x4 image whose rows are all equal to the given row, so the vertical
 * weights (which sum to 1) don't change the result.
 *
 * @param row
 */
function imageWithColumns(row: Color[]) {
  return createTestImage(4, 4, [...row, ...row, ...row, ...row]);
}

describe("SplineInterpolator class", () => {
  const interpolator = new SplineInterpolator();

  describe("interpolate() method", () => {
    it("should blur at pixel centers", () => {
      // Weights at 0: [1/6, 2/3, 1/6, 0].
      const image = imageWithColumns([
        [0, 0, 0, 255],
        [0, 0, 0, 255],
        [180, 0, 0, 255],
        [0, 0, 0, 255],
      ]);
      expect(interpolator.interpolate(image, 1, 1)).toEqual([30, 0, 0, 255]);
    });

    it("should interpolate the 4x4 neighbourhood with B-spline weights", () => {
      // Weights at 0.5: [1/48, 23/48, 23/48, 1/48].
      const image = imageWithColumns([
        [0, 0, 0, 255],
        [0, 0, 0, 255],
        [180, 0, 0, 255],
        [0, 0, 0, 255],
      ]);
      // r = 180 * 23 / 48 = 86.25
      expect(interpolator.interpolate(image, 1.5, 1)).toEqual([86, 0, 0, 255]);
    });

    it("should weight colors by alpha", () => {
      const image = imageWithColumns([
        [0, 0, 0, 255],
        [0, 0, 0, 255],
        [180, 0, 0, 255],
        [180, 0, 0, 0],
      ]);
      // alpha weight sum = 47/48, r = 180 * 23/48 / (47/48) = 88.09,
      // alpha = 255 * 47/48 = 249.69
      expect(interpolator.interpolate(image, 1.5, 1)).toEqual([88, 0, 0, 250]);
    });

    it("should read virtual pixels outside the image", () => {
      const image = withTransparentVirtualPixels(
        createTestImage(1, 1, [[90, 60, 30, 255]])
      );
      // Single opaque pixel, weight (2/3)^2 = 4/9 in alpha.
      expect(interpolator.interpolate(image, 0, 0)).toEqual([90, 60, 30, 113]);
    });
  });
});
