/**
 * Machine epsilon used in calculations.
 *
 * @see https://en.wikipedia.org/wiki/Machine_epsilon
 */
export const EPSILON =
  Number.EPSILON === undefined ? Math.pow(2, -52) : Number.EPSILON;

/**
 * ImageMagick's MagickEpsilon (magick-type.h): the threshold IM uses for
 * "too small to divide by" checks, safe reciprocals and filter parameters.
 * Use it wherever the ported ImageMagick code uses MagickEpsilon.
 */
export const MAGICK_EPSILON = 1.0e-12;

/**
 * The largest number that can be represented in JavaScript.
 */
export const MAXIMUM_VALUE = Number.MAX_VALUE;

/**
 * Pi/2
 */
export const M_PI2 = Math.PI / 2;

/**
 * Pi * 2
 */
export const M_2PI = Math.PI * 2;
