import { perceptibleReciprocal } from "../utils";
import { besselI0 } from "./helpers";
import type { WeightingFunction } from "./WeightingFunction";
import type { WeightingFunctionFactory } from "./WeightingFunctionFactory";

/**
 * Kaiser weighting function factory.
 *
 * Kaiser (Bessel) windowing function: `I0(beta * sqrt(1 - x^2)) / I0(beta)`.
 * IM's default beta is `6.5` (`-define filter:kaiser-beta`, or
 * `filter:kaiser-alpha` times pi). Defined for `0 <= x <= 1`, as a window.
 *
 * @see https://github.com/ImageMagick/ImageMagick/blob/7.1.2-38/MagickCore/resize.c Kaiser() in IM resize.c
 */
export class KaiserFactory implements WeightingFunctionFactory<[number]> {
  /**
   * Creates kaiser() weighting function.
   *
   * @param beta Kaiser beta (IM default 6.5).
   */
  create(beta: number): WeightingFunction {
    // IM AcquireResizeFilter(): coefficient[1] = 1 / I0(beta).
    const normalization = perceptibleReciprocal(besselI0(beta));
    return function kaiser(x: number): number {
      return normalization * besselI0(beta * Math.sqrt(1.0 - x * x));
    };
  }
}
