import { Viewport } from "../../../pixel-accessor";
import { Polar } from "./Polar";
import {
  type PolarDistortionArgs,
  polarCoefficients,
} from "./polarCoefficients";
import type { ReversePixelMapperFactory } from "../../ReversePixelMapperFactory";

/**
 * Creates the Polar distortion (Cartesian to polar view).
 *
 * Arguments: see {@link PolarDistortionArgs}. With the best-fit viewport the
 * output is the square around the outer circle; with fewer than 2 arguments
 * ImageMagick then also moves the centre to the origin `(0, 0)`, and so does
 * Lens.
 *
 * @see https://imagemagick.org/Usage/distorts/#polar Polar distortion at ImageMagick docs
 * @see https://github.com/ImageMagick/ImageMagick/blob/7.1.2-38/MagickCore/distort.c GenerateCoefficients(), PolarDistortion at ImageMagick source
 */
export class PolarFactory implements ReversePixelMapperFactory<PolarDistortionArgs> {
  /**
   * Returns Polar instance.
   *
   * @param args Polar arguments, see {@link PolarDistortionArgs}.
   * @param viewport Source image viewport.
   * @throws InvalidArgumentsLength when the number of arguments is 3 or more than 6.
   * @throws InvalidArgument when the radii are invalid.
   */
  create(args: PolarDistortionArgs, viewport: Viewport): Polar {
    return new Polar(
      viewport,
      polarCoefficients(args, viewport, "Polar", 6),
      args.length < 2
    );
  }
}
