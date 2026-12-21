import type { ReversePixelMapperFactory } from "../../ReversePixelMapperFactory";
import { BilinearForward } from "./BilinearForward";
import { bilinearCoefficients } from "./bilinearCoefficients";

/**
 * BilinearForward distortion factory.
 *
 * Fits the bilinear equations, which map source coordinates (u, v) to
 * destination coordinates (i, j), to control points by least squares:
 *
 *    i = c0*u + c1*v + c2*u*v + c3
 *    j = c4*u + c5*v + c6*u*v + c7
 *
 * and creates a {@link BilinearForward} reverse pixel mapper, which inverts
 * them per pixel. Straight lines in the source image that are parallel to the
 * axes stay straight in the destination image.
 *
 * Unlike ImageMagick, which falls back to Affine when given fewer than 4
 * control points, Lens throws `InvalidArgumentsLength`: it doesn't
 * silently switch to another distortion. Use the Affine distortion
 * explicitly for 1 to 3 control points.
 *
 * @see https://imagemagick.org/Usage/distorts/#bilinear Bilinear distortion at ImageMagick docs
 * @see https://github.com/ImageMagick/ImageMagick/blob/7.1.2-38/MagickCore/distort.c GenerateCoefficients(), BilinearForwardDistortion at ImageMagick source
 */
export class BilinearForwardFactory implements ReversePixelMapperFactory {
  /**
   * Returns BilinearForward instance.
   *
   * @param controlPoints Mappings of control points [u0, v0, x0, y0, ... , un, vn, xn, yn] where
   * (u*, v*) are source (x, y) point and (x*, y*) are destination (x, y) point.
   * @throws InvalidArgumentsLength when the number of arguments is not a multiple of 4, or less than 16.
   * @throws TypeError when the least-squares system can't be solved.
   */
  create(controlPoints: number[]): BilinearForward {
    return new BilinearForward(
      bilinearCoefficients(controlPoints, true, "BilinearForward")
    );
  }
}
