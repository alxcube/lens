import type { WeightingFunction } from "./WeightingFunction";
import type { WeightingFunctionFactory } from "./WeightingFunctionFactory";

/**
 * Upper bound of the Lagrange order (IM MagickMaxLagrangeOrder).
 */
const MAX_LAGRANGE_ORDER = 1024;

/**
 * Lagrange weighting function factory.
 *
 * Lagrange piecewise polynomial fit of sinc. The order depends on the window
 * support: `order = trunc(2 * windowSupport)` (a support of 2 gives a
 * piecewise cubic Lagrange-4). `0` beyond the filter support. See Survey:
 * Interpolation Methods, IEEE Transactions on Medical Imaging, Vol 18, No 11,
 * November 1999, p1049-1075, Equation 27 on p1064.
 *
 * @see https://github.com/ImageMagick/ImageMagick/blob/7.1.2-38/MagickCore/resize.c Lagrange() in IM resize.c
 */
export class LagrangeFactory implements WeightingFunctionFactory {
  /**
   * Creates lagrange() weighting function.
   */
  create(): WeightingFunction {
    return function lagrange(
      x: number,
      support: number,
      windowSupport: number
    ): number {
      if (x > support) {
        return 0.0;
      }
      let order = Math.trunc(2.0 * windowSupport); // pieces
      if (order > MAX_LAGRANGE_ORDER) {
        order = MAX_LAGRANGE_ORDER;
      }
      let n = Math.trunc(windowSupport + x);
      if (n > order) {
        n = order;
      }
      let value = 1.0;
      for (let i = 0; i < order; i++) {
        if (i !== n) {
          value *= (n - i - x) / (n - i);
        }
      }
      return value;
    };
  }
}
