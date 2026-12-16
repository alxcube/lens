import type { WeightingFunction } from "./WeightingFunction";
import type { WeightingFunctionFactory } from "./WeightingFunctionFactory";

/**
 * Cosine weighting function factory.
 *
 * Cosine window function: `cos((pi / 2) * x)`.
 *
 * @see https://github.com/ImageMagick/ImageMagick/blob/7.1.2-38/MagickCore/resize.c Cosine() in IM resize.c
 */
export class CosineFactory implements WeightingFunctionFactory {
  /**
   * Creates cosine() weighting function.
   */
  create(): WeightingFunction {
    const MagickPI2 = Math.PI / 2;
    return function cosine(x: number): number {
      return Math.cos(MagickPI2 * x);
    };
  }
}
