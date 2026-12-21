import { perceptibleReciprocal } from "../utils";
import type { WeightingFunction } from "./WeightingFunction";
import type { WeightingFunctionFactory } from "./WeightingFunctionFactory";

/**
 * Gaussian weighting function factory.
 *
 * `exp(-x^2 / (2 * sigma^2))`, unnormalised (normalisation isn't needed when
 * Gaussian is used as a filter). IM's default sigma is `0.5` (`-define
 * filter:sigma`). This separates sigma from the filter blur/support settings.
 *
 * @see https://github.com/ImageMagick/ImageMagick/blob/7.1.2-38/MagickCore/resize.c Gaussian() in IM resize.c
 */
export class GaussianFactory implements WeightingFunctionFactory<[number]> {
  /**
   * Creates gaussian() weighting function.
   *
   * @param sigma Gaussian sigma (IM default 0.5).
   */
  create(sigma: number): WeightingFunction {
    // IM AcquireResizeFilter(): coefficient[1] = 1 / (2 * sigma^2).
    const coefficient1 = perceptibleReciprocal(2.0 * sigma * sigma);
    return function gaussian(x: number): number {
      return Math.exp(-coefficient1 * x * x);
    };
  }
}
