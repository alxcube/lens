import { Shepards, SHEPARDS_DEFAULT_POWER } from "./Shepards";
import type { ReversePixelMapperFactory } from "../../ReversePixelMapperFactory";

/**
 * Creates the Shepards distortion from control points
 * `[u0, v0, x0, y0, ..., uN, vN, xN, yN]`, as in ImageMagick, with the
 * default power 2. To set another power (ImageMagick
 * `-define shepards:power`), create the mapper directly:
 * `new Shepards(controlPoints, power)`.
 *
 * @see https://imagemagick.org/Usage/distorts/#shepards Shepards distortion at ImageMagick docs
 * @see https://github.com/ImageMagick/ImageMagick/blob/7.1.2-38/MagickCore/distort.c GenerateCoefficients(), ShepardsDistortion at ImageMagick source
 */
export class ShepardsFactory implements ReversePixelMapperFactory {
  /**
   * Returns Shepards instance with the default power.
   *
   * @param controlPoints Mappings of control points [u0, v0, x0, y0, ... , un, vn, xn, yn] where (u*, v*) are
   * source (x, y) point and (x*, y*) are destination (x, y) point. At least 1 control point.
   * @throws InvalidArgumentsLength when no control points are given, or the number of arguments is not a multiple
   * of 4.
   */
  create(controlPoints: number[]): Shepards {
    return new Shepards(controlPoints, SHEPARDS_DEFAULT_POWER);
  }
}
