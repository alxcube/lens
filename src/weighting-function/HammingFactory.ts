import type { WeightingFunction } from "./WeightingFunction";
import type { WeightingFunctionFactory } from "./WeightingFunctionFactory";

/**
 * Hamming weighting function factory.
 *
 * Offset cosine window function: `0.54 + 0.46 * cos(pi * x)`.
 *
 * @see https://github.com/ImageMagick/ImageMagick/blob/7.1.2-38/MagickCore/resize.c Hamming() in IM resize.c
 */
export class HammingFactory implements WeightingFunctionFactory {
  /**
   * Creates hamming() weighting function.
   */
  create(): WeightingFunction {
    return function hamming(x: number): number {
      const cosine = Math.cos(Math.PI * x);
      return 0.54 + 0.46 * cosine;
    };
  }
}
