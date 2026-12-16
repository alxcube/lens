import { Affine, AffineFactory } from "../affine";
import { Polynomial } from "../polynomial";
import type { ReversePixelMapperFactory } from "../../ReversePixelMapperFactory";
import { bilinearCoefficients } from "./bilinearCoefficients";

/**
 * BilinearReverse distortion factory.
 *
 * Fits the bilinear equations, which map destination coordinates (x, y) to
 * source coordinates (u, v), to control points by least squares:
 *
 *    u = c0*x + c1*y + c2*x*y + c3
 *    v = c4*x + c5*y + c6*x*y + c7
 *
 * This is a polynomial of order 1.5, so the result is a {@link Polynomial}
 * reverse pixel mapper with the same coefficients (ImageMagick also notes the
 * equivalence to `Polynomial 1.5`). Straight lines in the destination image
 * that are parallel to the axes stay straight in the source image, so the
 * result is not the exact inverse of BilinearForward.
 *
 * As in ImageMagick, with fewer than 4 control points (fewer than 16
 * arguments) the distortion falls back to {@link Affine} (see {@link AffineFactory}).
 * ImageMagick has no best-fit viewport for this distortion, so neither has Lens
 * (with 4+ control points).
 *
 * @see https://imagemagick.org/Usage/distorts/#bilinear Bilinear distortion at ImageMagick docs
 * @see https://github.com/ImageMagick/ImageMagick/blob/7.1.2-38/MagickCore/distort.c GenerateCoefficients(), BilinearReverseDistortion at ImageMagick source
 */
export class BilinearReverseFactory implements ReversePixelMapperFactory {
  /**
   * BilinearReverseFactory constructor.
   *
   * @param affineFactory Factory used for the fallback with fewer than 4 control points.
   */
  constructor(private readonly affineFactory = new AffineFactory()) {}

  /**
   * Returns Polynomial (order 1.5) instance, or Affine instance when fewer than 4 control points are given.
   *
   * @param controlPoints Mappings of control points [u0, v0, x0, y0, ... , un, vn, xn, yn] where
   * (u*, v*) are source (x, y) point and (x*, y*) are destination (x, y) point.
   * @throws InvalidArgumentsLength when the number of arguments is not a multiple of 4, or no arguments are given.
   * @throws TypeError when the least-squares system can't be solved.
   */
  create(controlPoints: number[]): Polynomial | Affine {
    if (controlPoints.length < 16) {
      return this.affineFactory.create(controlPoints);
    }

    const c = bilinearCoefficients(controlPoints, false, "BilinearReverse");

    // Polynomial order 1.5 terms are [1, x, y, x*y] per axis.
    return new Polynomial([
      1.5,
      4,
      c[3],
      c[0],
      c[1],
      c[2],
      c[7],
      c[4],
      c[5],
      c[6],
    ]);
  }
}
