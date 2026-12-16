import { Viewport } from "../../../pixel-accessor";
import { Affine } from "./Affine";
import { MAGICK_EPSILON } from "../../../constants";
import { InvalidArgument, InvalidArgumentsLength } from "../../../exception";
import { degreesToRadians } from "../../../utils";
import type { ReversePixelMapperFactory } from "../../ReversePixelMapperFactory";

/**
 * ScaleRotateTranslate (SRT) distortion arguments, by number of arguments:
 *
 * * 1: `[angle]`
 * * 2: `[scale, angle]`
 * * 3: `[x, y, angle]`
 * * 4: `[x, y, scale, angle]`
 * * 5: `[x, y, scaleX, scaleY, angle]`
 * * 6: `[x, y, scale, angle, newX, newY]`
 * * 7: `[x, y, scaleX, scaleY, angle, newX, newY]`
 */
export type ScaleRotateTranslateDistortionArgs =
  | [number]
  | [number, number]
  | [number, number, number]
  | [number, number, number, number]
  | [number, number, number, number, number]
  | [number, number, number, number, number, number]
  | [number, number, number, number, number, number, number];

/**
 * Creates the ScaleRotateTranslate (SRT) distortion: an affine distortion
 * given as a centre, a scale, a rotation angle and a translation, rather
 * than as control points. The result is an {@link Affine} reverse pixel
 * mapper, as in ImageMagick, which converts SRT to an affine distortion.
 *
 * Actions, in order of application:
 * * `x, y`: centre of the transforms (default: the centre of the source
 *   image, including its viewport offset);
 * * `scaleX, scaleY`: scale the image by this amount (default: 1);
 * * `angle`: rotation angle in degrees, clockwise (required);
 * * `newX, newY`: move the centre here (default: `x, y`, no movement).
 *
 * @see https://imagemagick.org/Usage/distorts/#srt ScaleRotateTranslate distortion at ImageMagick docs
 * @see https://github.com/ImageMagick/ImageMagick/blob/7.1.2-38/MagickCore/distort.c GenerateCoefficients(), ScaleRotateTranslateDistortion at ImageMagick source
 */
export class ScaleRotateTranslateFactory implements ReversePixelMapperFactory<ScaleRotateTranslateDistortionArgs> {
  /**
   * Returns Affine instance.
   *
   * @param args SRT arguments, see {@link ScaleRotateTranslateDistortionArgs}.
   * @param viewport Source image viewport. Its centre is the default centre
   * of the transforms.
   */
  create(args: ScaleRotateTranslateDistortionArgs, viewport: Viewport): Affine {
    // Set default center, and default scale.
    let x = viewport.getWidth() / 2 + viewport.x1,
      nx = x,
      y = viewport.getHeight() / 2 + viewport.y1,
      ny = y,
      sx = 1,
      sy = 1,
      a: number;

    switch (args.length as number) {
      case 0:
        throw new InvalidArgumentsLength("Needs at least 1 argument");
      case 1:
        a = args[0];
        break;
      case 2:
        sx = sy = args[0];
        a = args[1]!;
        break;
      default:
        x = nx = args[0];
        y = ny = args[1]!;
        switch (args.length as number) {
          case 3:
            a = args[2]!;
            break;
          case 4:
            sx = sy = args[2]!;
            a = args[3]!;
            break;
          case 5:
            sx = args[2]!;
            sy = args[3]!;
            a = args[4]!;
            break;
          case 6:
            sx = sy = args[2]!;
            a = args[3]!;
            nx = args[4]!;
            ny = args[5]!;
            break;
          case 7:
            sx = args[2]!;
            sy = args[3]!;
            a = args[4]!;
            nx = args[5]!;
            ny = args[6]!;
            break;
          default:
            throw new InvalidArgumentsLength("Too Many Arguments (7 or less)");
        }
        break;
    }

    // Trap if sx or sy == 0 -- image is scaled out of existence!
    if (Math.abs(sx) < MAGICK_EPSILON || Math.abs(sy) < MAGICK_EPSILON) {
      throw new InvalidArgument("Zero Scale Given");
    }

    a = degreesToRadians(a);
    const cosine = Math.cos(a),
      sine = Math.sin(a);

    // Reverse affine coefficients, as IM stores them for AffineDistortion.
    const c0 = cosine / sx,
      c1 = sine / sx,
      c3 = -sine / sy,
      c4 = cosine / sy;

    return new Affine([
      c0,
      c1,
      x - nx * c0 - ny * c1,
      c3,
      c4,
      y - nx * c3 - ny * c4,
    ]);
  }
}
