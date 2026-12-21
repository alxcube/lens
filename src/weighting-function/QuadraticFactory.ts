import type { WeightingFunction } from "./WeightingFunction";
import type { WeightingFunctionFactory } from "./WeightingFunctionFactory";

/**
 * Quadratic weighting function factory.
 *
 * 2nd order (quadratic) B-Spline approximation of Gaussian:
 * `0.75 - x^2` for `x < 0.5`, `0.5 * (x - 1.5)^2` for `x < 1.5`, else `0`.
 *
 * @see https://github.com/ImageMagick/ImageMagick/blob/7.1.2-38/MagickCore/resize.c Quadratic() in IM resize.c
 */
export class QuadraticFactory implements WeightingFunctionFactory {
  /**
   * Creates quadratic() weighting function.
   */
  create(): WeightingFunction {
    return function quadratic(x: number): number {
      if (x < 0.5) {
        return 0.75 - x * x;
      }
      if (x < 1.5) {
        return 0.5 * (x - 1.5) * (x - 1.5);
      }
      return 0.0;
    };
  }
}
