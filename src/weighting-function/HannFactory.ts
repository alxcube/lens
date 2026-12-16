import type { WeightingFunction } from "./WeightingFunction";
import type { WeightingFunctionFactory } from "./WeightingFunctionFactory";

/**
 * Hann weighting function factory.
 *
 * Cosine window function: `0.5 + 0.5 * cos(pi * x)`.
 *
 * @see https://github.com/ImageMagick/ImageMagick/blob/7.1.2-38/MagickCore/resize.c Hann() in IM resize.c
 */
export class HannFactory implements WeightingFunctionFactory {
  /**
   * Creates hann() weighting function.
   */
  create(): WeightingFunction {
    return function hann(x: number): number {
      const cosine = Math.cos(Math.PI * x);
      return 0.5 + 0.5 * cosine;
    };
  }
}
