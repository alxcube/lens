import { Viewport } from "../../../pixel-accessor";
import { Cylinder2Plane } from "./Cylinder2Plane";
import { type CylinderDistortionArgs, cylinderFov } from "./cylinderFov";
import type { ReversePixelMapperFactory } from "../../ReversePixelMapperFactory";

/**
 * Creates the Cylinder2Plane distortion.
 *
 * Arguments: see {@link CylinderDistortionArgs}. More arguments are accepted
 * and ignored, as in ImageMagick. The best-fit viewport is IM's exact
 * Cylinder2Plane geometry, at `(0, 0)`.
 *
 * @see https://imagemagick.org/Usage/distorts/#cylinder2plane Cylinder2Plane distortion at ImageMagick docs
 * @see https://github.com/ImageMagick/ImageMagick/blob/7.1.2-38/MagickCore/distort.c GenerateCoefficients(), Cylinder2PlaneDistortion at ImageMagick source
 */
export class Cylinder2PlaneFactory implements ReversePixelMapperFactory<CylinderDistortionArgs> {
  /**
   * Returns Cylinder2Plane instance.
   *
   * @param args Cylinder2Plane arguments, see {@link CylinderDistortionArgs}.
   * @param viewport Source image viewport.
   * @throws InvalidArgumentsLength when no arguments are given.
   * @throws InvalidArgument when the field of view angle is not within (0, 160] degrees.
   */
  create(args: CylinderDistortionArgs, viewport: Viewport): Cylinder2Plane {
    return new Cylinder2Plane(viewport, cylinderFov(args, "Cylinder2Plane"));
  }
}
