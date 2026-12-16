import { Viewport } from "../../../pixel-accessor";
import { Barrel } from "./Barrel";
import {
  type BarrelDistortionArgs,
  barrelCoefficients,
} from "./barrelCoefficients";
import type { ReversePixelMapperFactory } from "../../ReversePixelMapperFactory";

/**
 * Creates the Barrel distortion (lens barrel / pincushion correction): a
 * radial polynomial about a centre, where the source radius is
 * `Rs = (A*Rd^3 + B*Rd^2 + C*Rd + D) * Rd` for destination radius `Rd`.
 *
 * Arguments: see {@link BarrelDistortionArgs}. The radius is normalised to
 * half the smaller of the source image width and height. ImageMagick has no
 * best-fit viewport for this distortion, so neither has Lens.
 *
 * @see https://imagemagick.org/Usage/distorts/#barrel Barrel distortion at ImageMagick docs
 * @see https://github.com/ImageMagick/ImageMagick/blob/7.1.2-38/MagickCore/distort.c GenerateCoefficients(), BarrelDistortion at ImageMagick source
 */
export class BarrelFactory implements ReversePixelMapperFactory<BarrelDistortionArgs> {
  /**
   * Returns Barrel instance.
   *
   * @param args Barrel arguments, see {@link BarrelDistortionArgs}.
   * @param viewport Source image viewport.
   * @throws InvalidArgumentsLength when the number of arguments is not 3, 4, 5, 6, 8 or 10.
   */
  create(args: BarrelDistortionArgs, viewport: Viewport): Barrel {
    return new Barrel(barrelCoefficients(args, viewport, "Barrel"));
  }
}
