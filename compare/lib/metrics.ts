import pixelmatch from "pixelmatch";
import { createImage, type RawImage } from "./png";

/**
 * Comparison metrics of two equally sized images.
 */
export interface CompareMetrics {
  /**
   * Pixels pixelmatch reports as different.
   */
  mismatchedPixels: number;

  /**
   * mismatchedPixels / total pixels.
   */
  mismatchRatio: number;

  /**
   * Max absolute difference per channel [r, g, b, a]. Colors are compared
   * premultiplied by alpha (rounded), alpha as is.
   */
  maxChannelDiff: [number, number, number, number];

  /**
   * Root mean square error over all RGBA values (0..255 scale, colors
   * premultiplied by alpha).
   */
  rmse: number;

  /**
   * Peak signal-to-noise ratio, dB. Infinity for identical images.
   */
  psnr: number;
}

/**
 * pixelmatch color threshold (0..1, its default is 0.1).
 */
export const PIXELMATCH_THRESHOLD = 0.1;

/**
 * Compares two images of the same size.
 *
 * Max diff / RMSE compare colors premultiplied by alpha. Straight-alpha colors
 * of (nearly) transparent pixels are invisible and numerically unstable: a
 * pixel with alpha 1 can have any color, so comparing them raw only adds noise.
 *
 * @param expected ImageMagick image.
 * @param actual Lens image.
 * @returns Metrics, the pixelmatch diff image and a grayscale map of the
 *  largest per-pixel channel difference (amplified x8).
 */
export function compareImages(
  expected: RawImage,
  actual: RawImage
): { metrics: CompareMetrics; diff: RawImage; absDiff: RawImage } {
  const { width, height } = expected;
  if (actual.width !== width || actual.height !== height) {
    throw new RangeError("Images must have the same size");
  }
  const diff = createImage(width, height);
  const mismatchedPixels = pixelmatch(
    expected.data,
    actual.data,
    diff.data,
    width,
    height,
    { threshold: PIXELMATCH_THRESHOLD, includeAA: true }
  );

  const absDiff = createImage(width, height);
  const maxChannelDiff: [number, number, number, number] = [0, 0, 0, 0];
  let squares = 0;
  const e = expected.data;
  const a = actual.data;
  for (let i = 0; i < e.length; i += 4) {
    const eAlpha = e[i + 3] / 255;
    const aAlpha = a[i + 3] / 255;
    let pixelDiff = 0;
    for (let c = 0; c < 4; c++) {
      // Colors are compared premultiplied by alpha: that's what is visible.
      const d =
        c === 3
          ? Math.abs(e[i + 3] - a[i + 3])
          : Math.round(Math.abs(e[i + c] * eAlpha - a[i + c] * aAlpha));
      if (d > maxChannelDiff[c]) {
        maxChannelDiff[c] = d;
      }
      squares += d * d;
      pixelDiff = Math.max(pixelDiff, d);
    }
    // Grayscale map of the largest channel difference, amplified x8.
    absDiff.data[i] = absDiff.data[i + 1] = absDiff.data[i + 2] = pixelDiff * 8;
    absDiff.data[i + 3] = 255;
  }
  const rmse = Math.sqrt(squares / e.length);
  const psnr = rmse === 0 ? Infinity : 20 * Math.log10(255 / rmse);

  return {
    metrics: {
      mismatchedPixels,
      mismatchRatio: mismatchedPixels / (width * height),
      maxChannelDiff,
      rmse,
      psnr,
    },
    diff,
    absDiff,
  };
}
