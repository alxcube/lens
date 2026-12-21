import { Viewport } from "../../../pixel-accessor";
import { Plane2Cylinder } from "./Plane2Cylinder";
import { type CylinderDistortionArgs, cylinderFov } from "./cylinderFov";
import type { ReversePixelMapperFactory } from "../../ReversePixelMapperFactory";

/**
 * Creates the Plane2Cylinder distortion.
 *
 * Arguments: see {@link CylinderDistortionArgs}. More arguments are accepted
 * and ignored, as in ImageMagick. The best-fit viewport is IM's exact
 * Plane2Cylinder geometry, at `(0, 0)`.
 *
 * @see https://imagemagick.org/Usage/distorts/#plane2cylinder Plane2Cylinder distortion at ImageMagick docs
 * @see https://github.com/ImageMagick/ImageMagick/blob/7.1.2-38/MagickCore/distort.c GenerateCoefficients(), Plane2CylinderDistortion at ImageMagick source
 */
export class Plane2CylinderFactory implements ReversePixelMapperFactory<CylinderDistortionArgs> {
  /**
   * Returns Plane2Cylinder instance.
   *
   * @param args Plane2Cylinder arguments, see {@link CylinderDistortionArgs}.
   * @param viewport Source image viewport.
   * @throws InvalidArgumentsLength when no arguments are given.
   * @throws InvalidArgument when the field of view angle is not within (0, 160] degrees.
   */
  create(args: CylinderDistortionArgs, viewport: Viewport): Plane2Cylinder {
    return new Plane2Cylinder(viewport, cylinderFov(args, "Plane2Cylinder"));
  }
}
