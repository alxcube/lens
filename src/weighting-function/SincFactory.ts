import type { WeightingFunction } from "./WeightingFunction";
import type { WeightingFunctionFactory } from "./WeightingFunctionFactory";

/**
 * Sinc weighting function factory.
 *
 * Scaled sinc function using a trig call: `sin(pi * x) / (pi * x)`, `1` at 0.
 *
 * @see https://github.com/ImageMagick/ImageMagick/blob/7.1.2-38/MagickCore/resize.c Sinc() in IM resize.c
 */
export class SincFactory implements WeightingFunctionFactory {
  /**
   * Creates sinc() weighting function.
   */
  create(): WeightingFunction {
    return function sinc(x: number): number {
      if (x !== 0.0) {
        const alpha = Math.PI * x;
        return Math.sin(alpha) / alpha;
      }
      return 1.0;
    };
  }
}
