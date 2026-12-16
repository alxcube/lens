import type { WeightingFunction } from "./WeightingFunction";
import type { WeightingFunctionFactory } from "./WeightingFunctionFactory";

/**
 * Blackman weighting function factory.
 *
 * 2nd order cosine windowing function:
 * `0.42 + 0.5 * cos(pi * x) + 0.08 * cos(2 * pi * x)`, refactored (Chantal
 * Racette, Nicolas Robidoux) to one trig call: `0.34 + c * (0.5 + c * 0.16)`
 * with `c = cos(pi * x)`.
 *
 * @see https://github.com/ImageMagick/ImageMagick/blob/7.1.2-38/MagickCore/resize.c Blackman() in IM resize.c
 */
export class BlackmanFactory implements WeightingFunctionFactory {
  /**
   * Creates blackman() weighting function.
   */
  create(): WeightingFunction {
    return function blackman(x: number): number {
      const cosine = Math.cos(Math.PI * x);
      return 0.34 + cosine * (0.5 + cosine * 0.16);
    };
  }
}
