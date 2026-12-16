import type { PixelAccessor } from "../pixel-accessor";
import type { Color } from "../types";
import { bicubicInterpolate, splineWeights } from "./bicubic";
import type { ColorInterpolator } from "./ColorInterpolator";

/**
 * Cubic B-spline interpolation of the 4x4 neighbourhood starting at
 * (floor(x) - 1, floor(y) - 1). Ports ImageMagick `SplineInterpolatePixel`
 * (InterpolatePixelInfo() in pixel.c): color channels are weighted by alpha.
 * The B-spline doesn't pass through the pixel values, so the result is
 * blurred, even at pixel centers.
 */
export class SplineInterpolator implements ColorInterpolator {
  /**
   * @inheritDoc
   */
  interpolate(image: PixelAccessor, x: number, y: number): Color {
    return bicubicInterpolate(image, x, y, splineWeights);
  }
}
