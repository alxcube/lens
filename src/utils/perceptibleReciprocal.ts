import { MAGICK_EPSILON } from "../constants";

/**
 * Return 1/x where x is perceptible (not unlimited or infinitesimal): for
 * `|x| < MAGICK_EPSILON` (1e-12) it returns `±1 / MAGICK_EPSILON` with the sign
 * of x. Same as ImageMagick's MagickSafeReciprocal() (statistic-private.h in
 * IM 7.1.2; formerly PerceptibleReciprocal()).
 *
 * @param x
 */
export function perceptibleReciprocal(x: number): number {
  const sign = x < 0 ? -1 : 1;

  if (sign * x >= MAGICK_EPSILON) {
    return 1 / x;
  }

  return sign / MAGICK_EPSILON;
}
