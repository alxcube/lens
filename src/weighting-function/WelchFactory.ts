import type { WeightingFunction } from "./WeightingFunction";
import type { WeightingFunctionFactory } from "./WeightingFunctionFactory";

/**
 * Welch weighting function factory.
 *
 * Welch parabolic windowing function: `1 - x^2` for `x < 1`, else `0`.
 *
 * @see https://github.com/ImageMagick/ImageMagick/blob/7.1.2-38/MagickCore/resize.c Welch() in IM resize.c
 */
export class WelchFactory implements WeightingFunctionFactory {
  /**
   * Creates welch() weighting function.
   */
  create(): WeightingFunction {
    return function welch(x: number): number {
      if (x < 1.0) {
        return 1.0 - x * x;
      }
      return 0.0;
    };
  }
}
