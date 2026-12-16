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

/**
 * Reads a `columns` x `rows` neighbourhood starting at (x, y), weighting color
 * channels by alpha, as ImageMagick's AlphaBlendPixelInfo() (pixel.c) does
 * for images with an alpha channel.
 *
 * @internal
 * @param image
 * @param x Integer x-coordinate of the top-left pixel.
 * @param y Integer y-coordinate of the top-left pixel.
 * @param columns
 * @param rows
 */
export function readAlphaWeighted(
  image: PixelAccessor,
  x: number,
  y: number,
  columns: number,
  rows: number
): AlphaWeightedPixels {
  const quantumScale = 1 / image.getQuantumRange();
  const pixels: Color[] = [];
  const colors: number[] = [];
  const alphas: number[] = [];
  const weights: number[] = [];
  for (let v = y; v < y + rows; v++) {
    for (let u = x; u < x + columns; u++) {
      const pixel = image.getPixelColor(u, v);
      const [r, g, b, a] = pixel;
      pixels.push(pixel);
      const alpha = quantumScale * a;
      colors.push(alpha * r, alpha * g, alpha * b);
      alphas.push(a);
      weights.push(alpha);
    }
  }
  return { pixels, colors, alphas, weights };
}
