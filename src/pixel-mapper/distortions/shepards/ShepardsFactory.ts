import { Shepards, SHEPARDS_DEFAULT_POWER } from "./Shepards";
import type { ReversePixelMapperFactory } from "../../ReversePixelMapperFactory";

/**
 * Creates the Shepards distortion from control points.
 *
 * Arguments are control points `[u0, v0, x0, y0, ..., uN, vN, xN, yN]`, as in
 * ImageMagick, optionally followed by one more number, the weighting power
 * (ImageMagick `-define shepards:power`, default 2):
 * `[u0, v0, x0, y0, ..., uN, vN, xN, yN, power]`. The power is recognised by
 * the argument count (4N + 1); ImageMagick has no such argument and rejects
 * that count.
 *
 * @see https://imagemagick.org/Usage/distorts/#shepards Shepards distortion at ImageMagick docs
 * @see https://github.com/ImageMagick/ImageMagick/blob/7.1.2-38/MagickCore/distort.c GenerateCoefficients(), ShepardsDistortion at ImageMagick source
 */
export class ShepardsFactory implements ReversePixelMapperFactory {
  /**
   * Returns Shepards instance.
   *
   * @param args Control points [u0, v0, x0, y0, ... , un, vn, xn, yn] where (u*, v*) are source (x, y) point and
   * (x*, y*) are destination (x, y) point, optionally followed by the power.
   * @throws InvalidArgumentsLength when no control points are given, or the number of arguments is neither 4N nor
   * 4N + 1.
   * @throws InvalidArgument when the power is not greater than 0.
   */
  create(args: number[]): Shepards {
    if (args.length > 4 && args.length % 4 === 1) {
      return new Shepards(args.slice(0, -1), args[args.length - 1]);
    }
    return new Shepards(args, SHEPARDS_DEFAULT_POWER);
  }
}
