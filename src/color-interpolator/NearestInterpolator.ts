import type { PixelAccessor } from "../pixel-accessor";
import type { Color } from "../types";
import type { ColorInterpolator } from "./ColorInterpolator";

/**
 * Nearest neighbour: returns the color of the pixel whose center is closest,
 * (floor(x + 0.5), floor(y + 0.5)). Ports ImageMagick
 * `NearestInterpolatePixel` (InterpolatePixelInfo() in pixel.c). Unlike
 * {@link IntegerInterpolator} (floor), it rounds the coordinates.
 */
export class NearestInterpolator implements ColorInterpolator {
  /**
   * @inheritDoc
   */
  interpolate(image: PixelAccessor, x: number, y: number): Color {
    return image.getPixelColor(Math.floor(x + 0.5), Math.floor(y + 0.5));
  }
}
