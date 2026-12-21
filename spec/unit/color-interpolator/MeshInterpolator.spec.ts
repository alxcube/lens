import { describe, expect, it } from "vitest";
import { type Color, MeshInterpolator } from "../../../src";
import { createTestImage, withTransparentVirtualPixels } from "./testImage";

const gray = (value: number, alpha = 255): Color => [
  value,
  value,
  value,
  alpha,
];

describe("MeshInterpolator class", () => {
  const interpolator = new MeshInterpolator();

  describe("interpolate() method", () => {
    it("should split along the NW-SE diagonal when its corners have closer luma", () => {
      // |luma(0) - luma(3)| = 20 < |luma(1) - luma(2)| = 200
      const image = createTestImage(2, 2, [
        gray(100),
        gray(0),
        gray(200),
        gray(120),
      ]);
      // Top-right triangle (corner 1): 0.25 * 100 + 0.25 * 120 + 0.5 * 0
      expect(interpolator.interpolate(image, 0.75, 0.25)).toEqual(gray(55));
      // Bottom-left triangle (corner 2): 0.25 * 120 + 0.25 * 100 + 0.5 * 200
      expect(interpolator.interpolate(image, 0.25, 0.75)).toEqual(gray(155));
    });

    it("should split along the NE-SW diagonal otherwise", () => {
      const image = createTestImage(2, 2, [
        gray(0),
        gray(100),
        gray(120),
        gray(200),
      ]);
      // Top-left triangle (corner 0): 0.25 * 100 + 0.25 * 120 + 0.5 * 0
      expect(interpolator.interpolate(image, 0.25, 0.25)).toEqual(gray(55));
      // Bottom-right triangle (corner 3): 0.25 * 120 + 0.25 * 100 + 0.5 * 200
      expect(interpolator.interpolate(image, 0.75, 0.75)).toEqual(gray(155));
    });

    it("should weight colors by alpha", () => {
      const image = createTestImage(2, 2, [
        gray(0, 0),
        gray(100),
        gray(120),
        gray(200),
      ]);
      // Top-left triangle: alpha weights 0, 0.25, 0.25.
      // color = (25 + 30) / 0.5 = 110, alpha = 0.5 * 255 = 127.5
      expect(interpolator.interpolate(image, 0.25, 0.25)).toEqual(
        gray(110, 128)
      );
    });

    it("should read virtual pixels outside the image", () => {
      const image = withTransparentVirtualPixels(
        createTestImage(1, 1, [gray(80)])
      );
      // Corners: 0 = gray(80), 1..3 = transparent black; luma differences
      // 80 and 0, so NE-SW diagonal, top-left triangle.
      expect(interpolator.interpolate(image, 0.25, 0.25)).toEqual(
        gray(80, 128)
      );
    });
  });
});
