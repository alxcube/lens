/* eslint-disable no-loss-of-precision -- coefficients copied verbatim from IM resize.c */
import type { WeightingFunction } from "./WeightingFunction";
import type { WeightingFunctionFactory } from "./WeightingFunctionFactory";

// IM resize.c SincFast(), MAGICKCORE_QUANTUM_DEPTH <= 16 branch (the Q16
// build Lens is compared against). Max. abs. rel. error 2.2e-8 < 1/2^25.
const c0 = 0.173611107357320220183368594093166520811e-2;
const c1 = -0.384240921114946632192116762889211361285e-3;
const c2 = 0.394201182359318128221229891724947048771e-4;
const c3 = -0.250963301609117217660068889165550534856e-5;
const c4 = 0.11190203281809578441423778207136880512e-6;
const c5 = -0.372895101408779549368465614321137048875e-8;
const c6 = 0.95769419667757257031981678018871851833e-10;
const c7 = -0.187208577776590710853865174371617338991e-11;
const c8 = 0.253524321426864752676094495396308636823e-13;
const c9 = -0.177084805010701112639035485248501049364e-15;

/**
 * SincFast weighting function factory.
 *
 * Approximation of `sin(pi * x) / (pi * x)` over `[-4, 4]` by Nicolas Robidoux
 * and Chantal Racette (minimax polynomial, Remez algorithm). Outside of that
 * interval the trig formula is used. Lens uses the coefficients of IM's
 * 16-bit quantum depth build (max. abs. rel. error 2.2e-8).
 *
 * @see https://github.com/ImageMagick/ImageMagick/blob/7.1.2-38/MagickCore/resize.c SincFast() in IM resize.c
 */
export class SincFastFactory implements WeightingFunctionFactory {
  /**
   * Creates sincFast() weighting function.
   */
  create(): WeightingFunction {
    return function sincFast(x: number): number {
      if (x > 4.0) {
        const alpha = Math.PI * x;
        return Math.sin(alpha) / alpha;
      }
      // The approximations only depend on x^2 (sinc is an even function).
      const xx = x * x;
      const p =
        c0 +
        xx *
          (c1 +
            xx *
              (c2 +
                xx *
                  (c3 +
                    xx *
                      (c4 +
                        xx *
                          (c5 +
                            xx * (c6 + xx * (c7 + xx * (c8 + xx * c9))))))));
      return (xx - 1.0) * (xx - 4.0) * (xx - 9.0) * (xx - 16.0) * p;
    };
  }
}
