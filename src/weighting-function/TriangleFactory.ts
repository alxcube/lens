import type { WeightingFunction } from "./WeightingFunction";
import type { WeightingFunctionFactory } from "./WeightingFunctionFactory";

/**
 * Triangle weighting function factory.
 *
 * 1st order (linear) B-Spline, bilinear interpolation, Tent 1D filter, or a
 * Bartlett 2D Cone filter. Also used as a Bartlett windowing function for
 * Sinc/Jinc.
 *
 * @see https://github.com/ImageMagick/ImageMagick/blob/7.1.2-38/MagickCore/resize.c Triangle() in IM resize.c
 */
export class TriangleFactory implements WeightingFunctionFactory {
  /**
   * Creates triangle() weighting function.
   */
  create(): WeightingFunction {
    return function triangle(x: number): number {
      if (x < 1.0) {
        return 1.0 - x;
      }
      return 0.0;
    };
  }
}
