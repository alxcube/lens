import type { ImageAdapter } from "../image-adapter";
import type { Color } from "../types";
import type { ColorInterpolator } from "./ColorInterpolator";

/**
 * Background Color interpolator. Used for debugging EWA failures.
 */
export class BackgroundInterpolator implements ColorInterpolator {
  /**
   * Returns image background color.
   *
   * @param image
   */
  interpolate(image: ImageAdapter<unknown>): Color {
    return image.getBackgroundColor();
  }
}
