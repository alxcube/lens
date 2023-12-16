import type { ImageAdapter } from "../image-adapter";
import type { Color } from "../types";

/**
 * Color interpolator interface
 */
export interface ColorInterpolator {
  /**
   * Interpolates pixel color at given pixel coordinates
   *
   * @param image
   * @param x
   * @param y
   */
  interpolate(image: ImageAdapter<unknown>, x: number, y: number): Color;
}
