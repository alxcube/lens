import { besselOrderOne } from "./helpers";
import type { WeightingFunction } from "./WeightingFunction";
import type { WeightingFunctionFactory } from "./WeightingFunctionFactory";

/**
 * Jinc weighting function factory.
 *
 * `J1(pi * x) / x`, `pi / 2` at 0 (it isn't normalised to 1, as in IM). The
 * radial (cylindrical) counterpart of Sinc. See Pratt "Digital Image
 * Processing" p.97. Paul Heckbert's "zoom" called it "Bessel". J1 is IM's
 * BesselOrderOne() approximation.
 *
 * @see https://github.com/ImageMagick/ImageMagick/blob/7.1.2-38/MagickCore/resize.c Jinc() in IM resize.c
 */
export class JincFactory implements WeightingFunctionFactory {
  /**
   * Creates jinc() weighting function.
   */
  create(): WeightingFunction {
    return function jinc(x: number): number {
      if (x === 0.0) {
        return 0.5 * Math.PI;
      }
      return besselOrderOne(Math.PI * x) / x;
    };
  }
}
