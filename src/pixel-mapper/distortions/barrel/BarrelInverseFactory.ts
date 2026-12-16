import { Viewport } from "../../../pixel-accessor";
import { Barrel } from "./Barrel";
import {
  type BarrelDistortionArgs,
  barrelCoefficients,
} from "./barrelCoefficients";
import type { ReversePixelMapperFactory } from "../../ReversePixelMapperFactory";

/**
 * Creates the BarrelInverse distortion: the radial polynomial of
 * {@link BarrelFactory} applied as a divisor, so the source radius is
 * `Rs = Rd / (A*Rd^3 + B*Rd^2 + C*Rd + D)` for destination radius `Rd`.
 * It is not the exact inverse of Barrel with the same arguments, but close to
 * it for small coefficients.
 *
 * Arguments: see {@link BarrelDistortionArgs}. ImageMagick has no best-fit
 * viewport for this distortion, so neither has Lens.
 *
 * @see https://imagemagick.org/Usage/distorts/#barrelinverse BarrelInverse distortion at ImageMagick docs
 * @see https://github.com/ImageMagick/ImageMagick/blob/7.1.2-38/MagickCore/distort.c GenerateCoefficients(), BarrelInverseDistortion at ImageMagick source
 */
export class BarrelInverseFactory implements ReversePixelMapperFactory<BarrelDistortionArgs> {
  /**
   * Returns Barrel instance in inverse mode.
   *
   * @param args BarrelInverse arguments, see {@link BarrelDistortionArgs}.
   * @param viewport Source image viewport.
   * @throws InvalidArgumentsLength when the number of arguments is not 3, 4, 5, 6, 8 or 10.
   */
  create(args: BarrelDistortionArgs, viewport: Viewport): Barrel {
    return new Barrel(
      barrelCoefficients(args, viewport, "BarrelInverse"),
      true
    );
  }
}
