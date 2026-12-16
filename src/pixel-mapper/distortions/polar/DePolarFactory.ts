import { Viewport } from "../../../pixel-accessor";
import { DePolar } from "./DePolar";
import {
  type PolarDistortionArgs,
  polarCoefficients,
} from "./polarCoefficients";
import type { ReversePixelMapperFactory } from "../../ReversePixelMapperFactory";

/**
 * Creates the DePolar distortion (polar to Cartesian view), the reverse of
 * Polar.
 *
 * Arguments: see {@link PolarDistortionArgs} (7 or 8 arguments are accepted
 * and the extra ones ignored, as in ImageMagick). The best-fit viewport is
 * IM's exact DePolar geometry, at `(0, 0)`.
 *
 * @see https://imagemagick.org/Usage/distorts/#depolar DePolar distortion at ImageMagick docs
 * @see https://github.com/ImageMagick/ImageMagick/blob/7.1.2-38/MagickCore/distort.c GenerateCoefficients(), DePolarDistortion at ImageMagick source
 */
export class DePolarFactory implements ReversePixelMapperFactory<PolarDistortionArgs> {
  /**
   * Returns DePolar instance.
   *
   * @param args DePolar arguments, see {@link PolarDistortionArgs}.
   * @param viewport Source image viewport.
   * @throws InvalidArgumentsLength when the number of arguments is 3 or more than 8.
   * @throws InvalidArgument when the radii are invalid.
   */
  create(args: PolarDistortionArgs, viewport: Viewport): DePolar {
    return new DePolar(
      viewport,
      polarCoefficients(args, viewport, "DePolar", 8)
    );
  }
}
