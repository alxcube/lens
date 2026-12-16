import type { PixelAccessor } from "../pixel-accessor";
import type { Color } from "../types";

/**
 * ImageMagick MagickEpsilon.
 *
 * @internal
 */
const MAGICK_EPSILON = 1.0e-12;

/**
 * Return 1/x, or +-1/MagickEpsilon when x is too small (ImageMagick
 * MagickSafeReciprocal()).
 *
 * @internal
 * @param x
 */
export function safeReciprocal(x: number): number {
  const sign = x < 0 ? -1 : 1;
  if (sign * x >= MAGICK_EPSILON) {
    return 1 / x;
  }
  return sign / MAGICK_EPSILON;
}

/**
 * Rounds a channel value and clamps it to 0..quantumRange.
 *
 * @internal
 * @param value
 * @param quantumRange
 */
export function toQuantum(value: number, quantumRange: number): number {
  const rounded = Math.round(value);
  return rounded < 0 ? 0 : rounded > quantumRange ? quantumRange : rounded;
}

/**
 * Alpha-weighted pixels of a rectangular neighbourhood, in row-major order.
 *
 * @internal
 */
export interface AlphaWeightedPixels {
  /**
   * Pixel colors as read.
   */
  pixels: Color[];

  /**
   * Color channels multiplied by alpha (0..1): r, g, b per pixel.
   */
  colors: number[];

  /**
   * Raw alpha channel values (0..quantumRange).
   */
  alphas: number[];

  /**
   * Alpha weights (0..1), as ImageMagick's `alpha[]` array.
   */
  weights: number[];
}

/*
 * Buffers reused by every readAlphaWeighted() call (at most a 4x4
 * neighbourhood). Allocating new arrays per interpolated pixel made the
 * interpolators up to a third slower. Interpolation is synchronous and not
 * re-entrant, so one set of buffers is enough.
 */
const PIXELS: Color[] = new Array(16);
const COLORS: number[] = new Array(48).fill(0);
const ALPHAS: number[] = new Array(16).fill(0);
const WEIGHTS: number[] = new Array(16).fill(0);
const RESULT: AlphaWeightedPixels = {
  pixels: PIXELS,
  colors: COLORS,
  alphas: ALPHAS,
  weights: WEIGHTS,
};

/**
 * Reads a `columns` x `rows` neighbourhood starting at (x, y), weighting color
 * channels by alpha, as ImageMagick's AlphaBlendPixelInfo() (pixel.c) does
 * for images with an alpha channel.
 *
 * The result and its arrays are shared buffers, overwritten by the next call:
 * use them before reading another neighbourhood and don't keep references.
 * Only the first `columns * rows` entries (`* 3` for `colors`) are valid.
 *
 * @internal
 * @param image
 * @param x Integer x-coordinate of the top-left pixel.
 * @param y Integer y-coordinate of the top-left pixel.
 * @param columns At most 4.
 * @param rows At most 4.
 */
export function readAlphaWeighted(
  image: PixelAccessor,
  x: number,
  y: number,
  columns: number,
  rows: number
): AlphaWeightedPixels {
  const quantumScale = 1 / image.getQuantumRange();
  let i = 0;
  for (let v = y; v < y + rows; v++) {
    for (let u = x; u < x + columns; u++) {
      const pixel = image.getPixelColor(u, v);
      const alpha = quantumScale * pixel[3];
      PIXELS[i] = pixel;
      COLORS[i * 3] = alpha * pixel[0];
      COLORS[i * 3 + 1] = alpha * pixel[1];
      COLORS[i * 3 + 2] = alpha * pixel[2];
      ALPHAS[i] = pixel[3];
      WEIGHTS[i] = alpha;
      i++;
    }
  }
  return RESULT;
}
