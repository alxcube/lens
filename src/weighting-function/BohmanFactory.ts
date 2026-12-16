import type { WeightingFunction } from "./WeightingFunction";
import type { WeightingFunctionFactory } from "./WeightingFunctionFactory";

/**
 * Bohman weighting function factory.
 *
 * 2nd order cosine windowing function:
 * `(1 - x) * cos(pi * x) + sin(pi * x) / pi`. Refactored (Nicolas Robidoux) to
 * one trig call and one sqrt, using that the support of Bohman is 1 (so
 * `sin(pi * x) >= 0`).
 *
 * @see https://github.com/ImageMagick/ImageMagick/blob/7.1.2-38/MagickCore/resize.c Bohman() in IM resize.c
 */
export class BohmanFactory implements WeightingFunctionFactory {
  /**
   * Creates bohman() weighting function.
   */
  create(): WeightingFunction {
    return function bohman(x: number): number {
      const cosine = Math.cos(Math.PI * x);
      const sine = Math.sqrt(1.0 - cosine * cosine);
      return (1.0 - x) * cosine + (1.0 / Math.PI) * sine;
    };
  }
}
