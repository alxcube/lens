import { Viewport } from "../../../pixel-accessor";
import { Arc } from "./Arc";
import { M_2PI, M_PI2, MAGICK_EPSILON } from "../../../constants";
import { InvalidArgument } from "../../../exception";
import { degreesToRadians } from "../../../utils";
import type { ReversePixelMapperFactory } from "../../ReversePixelMapperFactory";

/**
 * Arc distortion arguments.
 */
export type ArcDistortionArgs =
  | [number, number, number, number]
  | [number, number, number]
  | [number, number]
  | [number];

/**
 * Creates arc distortion class from arguments.
 *
 * Arguments:  **[angle, rotation, outer_radius, inner_radius]**
 * All but first argument are optional.
 *
 * By default, if the radii arguments are nor provided the image radius
 * is calculated so the horizontal center-line is fits the given arc
 * without scaling.
 *
 * The output image size is ALWAYS adjusted to contain the whole image,
 * and an offset is given to position image relative to the 0,0 point of
 * the origin, allowing users to use relative positioning onto larger
 * background.
 *
 * The arguments are converted to distortion coefficients.
 *
 *
 * @see https://imagemagick.org/api/MagickCore/distort_8c_source.html#l01095 Generating coefficients for arc
 * distortion at ImageMagick source.
 */
export class ArcFactory
  implements ReversePixelMapperFactory<ArcDistortionArgs>
{
  /**
   * Creates Arc instance.
   *
   * @param args Arguments:
   * * 0: **angle** - The angle over which to arc the image side-to-side.
   * * 1: **rotation** - Angle to rotate image from vertical center.
   * * 2: **outer_radius** - Set top edge of source image at this radius.
   * * 3: **inner_radius** - Set bottom edge to this radius (radial scaling).
   * @param viewport Source image viewport.
   */
  create(args: ArcDistortionArgs, viewport: Viewport): Arc {
    // IM distort.c GenerateCoefficients(), ArcDistortion: MagickEpsilon checks.
    if (args.length >= 1 && args[0] < MAGICK_EPSILON) {
      throw new InvalidArgument("Angle too small");
    }

    if (args.length >= 3 && args[2] !== undefined && args[2] < MAGICK_EPSILON) {
      throw new InvalidArgument("Outer radius too small");
    }

    let c0, c1, c2, c3;

    c0 = -M_PI2; // -90, place at top!

    if (args.length >= 1) {
      c1 = degreesToRadians(args[0]);
    } else {
      c1 = M_PI2; // zero arguments - center is at top
    }

    if (args.length >= 2 && args[1] !== undefined) {
      c0 += degreesToRadians(args[1]);
    }

    c0 /= M_2PI; // normalize radians
    c0 -= Math.round(c0);
    c0 *= M_2PI; // de-normalize back to radians

    c3 = viewport.getHeight() - 1;
    c2 = viewport.getWidth() / c1 + c3 / 2;

    // Outer radius alone (3 args) scales the radial size; with the inner
    // radius (4 args) it sets it, as in IM.
    if (args.length >= 3 && args[2] !== undefined) {
      if (args.length >= 4 && args[3] !== undefined) {
        c3 = args[2] - args[3];
      } else {
        c3 *= args[2] / c2;
      }

      c2 = args[2];
    }

    if (args.length >= 4 && Math.abs(c3) < MAGICK_EPSILON) {
      throw new InvalidArgument("Inner and outer radius are equal");
    }

    const c4 = (viewport.getWidth() - 1) / 2;

    return new Arc(viewport, c0, c1, c2, c3, c4);
  }
}
