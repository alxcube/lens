import { describe, expect, it } from "vitest";
import { NearestInterpolator } from "../../../src";
import { createTestImage, withTransparentVirtualPixels } from "./testImage";

describe("NearestInterpolator class", () => {
  const interpolator = new NearestInterpolator();
  const image = withTransparentVirtualPixels(
    createTestImage(2, 2, [
      [0, 0, 0, 255],
      [100, 0, 0, 255],
      [0, 200, 0, 255],
      [100, 200, 40, 128],
    ])
  );

  describe("interpolate() method", () => {
    it("should return the color of the pixel with the closest center", () => {
      expect(interpolator.interpolate(image, 0.49, 0.49)).toEqual([
        0, 0, 0, 255,
      ]);
      expect(interpolator.interpolate(image, 0.9, 0.2)).toEqual([
        100, 0, 0, 255,
      ]);
      expect(interpolator.interpolate(image, 0.5, 0.5)).toEqual([
        100, 200, 40, 128,
      ]);
    });

    it("should read virtual pixels outside the image", () => {
      expect(interpolator.interpolate(image, -0.6, 0)).toEqual([0, 0, 0, 0]);
      expect(interpolator.interpolate(image, -0.4, 0)).toEqual([0, 0, 0, 255]);
    });
  });
});
