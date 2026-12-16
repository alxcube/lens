import { MAGICK_EPSILON } from "../../../constants";
import { InvalidArgument, InvalidArgumentsLength } from "../../../exception";
import { degreesToRadians } from "../../../utils";

/**
 * Cylinder2Plane and Plane2Cylinder distortion arguments: `[fovAngle]`, the
 * angular field of view across the width of the source image, in degrees,
 * greater than 0 and at most 160.
 *
 * The centres of distortion are always the source image centre (including
 * its viewport offset) and, in the destination, the same point (or the
 * centre of the best-fit viewport). ImageMagick 7.1.2-38 accepts more
 * arguments but ignores them, and so does Lens: the centre arguments in IM's
 * usage notes are not implemented in IM.
 */
export type CylinderDistortionArgs = [number];

/**
 * Validates Cylinder2Plane / Plane2Cylinder arguments and returns the field
 * of view in radians (ImageMagick's coefficient 0), as GenerateCoefficients()
 * does for Cylinder2PlaneDistortion and Plane2CylinderDistortion.
 *
 * @param args Distortion arguments, see {@link CylinderDistortionArgs}.
 * Arguments after the first are ignored, as in IM.
 * @param name Distortion name, for error messages.
 * @throws InvalidArgumentsLength when no arguments are given.
 * @throws InvalidArgument when the angle is not within `(0, 160]` degrees.
 * @internal
 */
export function cylinderFov(args: readonly number[], name: string): number {
  if (args.length < 1) {
    throw new InvalidArgumentsLength(`${name} : 'Needs at least 1 argument'`);
  }
  const fov = args[0];
  if (fov < MAGICK_EPSILON || fov > 160) {
    throw new InvalidArgument(`${name} : Invalid FOV Angle`);
  }
  return degreesToRadians(fov);
}
