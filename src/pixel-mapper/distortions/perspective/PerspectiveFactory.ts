import { Affine, AffineFactory } from "../affine";
import { Perspective } from "./Perspective";
import { InvalidArgumentsLength } from "../../../exception";
import { LeastSquares } from "../../../utils";
import type { PerspectiveMatrix } from "./Perspective";
import type { ReversePixelMapperFactory } from "../../ReversePixelMapperFactory";

/**
 * Perspective distortion factory.
 *
 * As in ImageMagick, with fewer than 4 control points (fewer than 16
 * arguments) the distortion falls back to {@link Affine} (see {@link AffineFactory}).
 *
 * @see https://imagemagick.org/api/MagickCore/distort_8c_source.html#l00745 Generating perspective distortion matrix
 * from control points at ImageMagick source
 */
export class PerspectiveFactory implements ReversePixelMapperFactory {
  /**
   * PerspectiveFactory constructor.
   *
   * @param affineFactory Factory used for the fallback with fewer than 4 control points.
   */
  constructor(private readonly affineFactory = new AffineFactory()) {}

  /**
   * Creates Perspective instance using control points array, or Affine instance when fewer than 4 control points
   * are given.
   *
   * @param controlPoints Mappings of control points [u0, v0, x0, y0, ... , un, vn, xn, yn] where
   * (u*, v*) are source (x, y) point and (x*, y*) are destination (x, y) point.
   * @throws InvalidArgumentsLength when the number of arguments is not a multiple of 4, or no arguments are given.
   */
  create(controlPoints: number[]): Perspective | Affine {
    if (controlPoints.length < 16) {
      // IM GenerateCoefficients(): not enough control points, fall back to Affine.
      return this.affineFactory.create(controlPoints);
    }
    if (controlPoints.length % 4 !== 0) {
      throw new InvalidArgumentsLength(
        `Number of arguments must be multiple of 4 and at least 16 arguments (4 control points) expected. ` +
          `${controlPoints.length} arguments given.`
      );
    }

    const leastSquares = new LeastSquares(8, 1);

    for (let i = 0; i < controlPoints.length; i += 4) {
      const [u, v, x, y] = controlPoints.slice(i, i + 4);

      leastSquares
        .addTerms([x, y, 1, 0, 0, 0, -x * u, -y * u], [u])
        .addTerms([0, 0, 0, x, y, 1, -x * v, -y * v], [v]);
    }

    const matrix = leastSquares.solve()[0] as PerspectiveMatrix;

    /*
     * Calculate denominator! The ground-sky determination.
     * What is sign of the 'ground' in r() denominator affine function?
     * Just use any valid image coordinate (first control point) in
     * destination for determination of what part of view is 'ground'.
     */
    const denominator =
      matrix[6] * controlPoints[2] + matrix[7] * controlPoints[3] + 1 < 0
        ? -1
        : 1;

    return new Perspective(matrix, denominator);
  }
}
