import { Affine } from "./Affine";
import { InvalidArgumentsLength } from "../../../exception";
import { LeastSquares } from "../../../utils";
import type { ReversePixelMapperFactory } from "../../ReversePixelMapperFactory";

/**
 * Creates the RigidAffine distortion from control points: a least-squares
 * fit of an affine distortion restricted to scale, rotation and translation
 * (also known as a Euclidean or similarity transform), with no shear and the
 * same scale on both axes. The result is an {@link Affine} reverse pixel
 * mapper, as in ImageMagick.
 *
 * @see https://imagemagick.org/Usage/distorts/#rigid_affine RigidAffine distortion at ImageMagick docs
 * @see https://github.com/ImageMagick/ImageMagick/blob/7.1.2-38/MagickCore/distort.c GenerateCoefficients(), RigidAffineDistortion at ImageMagick source
 */
export class RigidAffineFactory implements ReversePixelMapperFactory {
  /**
   * Returns Affine instance.
   *
   * @param controlPoints Mappings of control points [u0, v0, x0, y0, ... , un, vn, xn, yn] where
   * (u*, v*) are source (x, y) point and (x*, y*) are destination (x, y) point.
   * At least 2 control points are required.
   * @throws InvalidArgumentsLength when fewer than 2 control points are given,
   * or the number of arguments is not a multiple of 4.
   * @throws TypeError when the least-squares system can't be solved.
   */
  create(controlPoints: number[]): Affine {
    if (controlPoints.length % 4 !== 0 || controlPoints.length < 8) {
      throw new InvalidArgumentsLength(
        `require at least 2 CPs: number of arguments must be multiple of 4 and at least 8 arguments ` +
          `(2 control points) expected. ${controlPoints.length} arguments given.`
      );
    }

    /*
     * Rigid affine (also known as a Euclidean transform), restricts affine
     * coefficients to 4 (S, R, Tx, Ty) with Sy=Sx and Ry = -Rx so that one has
     * only scale, rotation and translation. No skew.
     */
    const leastSquares = new LeastSquares(4, 1);

    for (let i = 0; i < controlPoints.length; i += 4) {
      const u = controlPoints[i],
        v = controlPoints[i + 1];

      leastSquares
        .addTerms([u, -v, 1, 0], [controlPoints[i + 2]])
        .addTerms([v, u, 0, 1], [controlPoints[i + 3]]);
    }

    const [s, r, tx, ty] = leastSquares.solve()[0];

    // Convert (S, R, Tx, Ty) to a forward affine matrix and invert it.
    return Affine.fromForwardMatrix([s, -r, tx, r, s, ty]);
  }
}
