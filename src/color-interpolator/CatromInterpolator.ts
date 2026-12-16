import type { PixelAccessor } from "../pixel-accessor";
import type { Color } from "../types";
import { bicubicInterpolate, catromWeights } from "./bicubic";
import type { ColorInterpolator } from "./ColorInterpolator";

/**
 * Catmull-Rom interpolation of the 4x4 neighbourhood starting at
 * (floor(x) - 1, floor(y) - 1). Ports ImageMagick `CatromInterpolatePixel`
 * (InterpolatePixelInfo() in pixel.c): color channels are weighted by alpha.
 * Sharper than bilinear; can overshoot near hard edges (results are clamped).
 */
export class CatromInterpolator implements ColorInterpolator {
  /**
   * @inheritDoc
   */
  interpolate(image: PixelAccessor, x: number, y: number): Color {
    return bicubicInterpolate(image, x, y, catromWeights);
  }
}
