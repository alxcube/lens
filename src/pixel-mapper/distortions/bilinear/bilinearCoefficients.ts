import { InvalidArgumentsLength } from "../../../exception";
import { LeastSquares } from "../../../utils";

/**
 * Fits the bilinear equations to control points by least squares, as
 * ImageMagick's GenerateCoefficients() does for BilinearForward and
 * BilinearReverse distortions:
 *
 *    a = c0*x + c1*y + c2*x*y + c3
 *    b = c4*x + c5*y + c6*x*y + c7
 *
 * For the reverse direction x, y are destination coordinates and a, b are
 * source coordinates (u, v). For the forward direction x, y are source
 * coordinates (u, v) and a, b are destination coordinates (IM swaps the
 * control point indexes).
 *
 * @param controlPoints Control points [u0, v0, x0, y0, ..., uN, vN, xN, yN], at least 4 points.
 * @param forward Fit source -> destination (BilinearForward) instead of destination -> source.
 * @param name Distortion name for error messages.
 * @returns 8 coefficients [c0, ..., c7].
 * @throws InvalidArgumentsLength when the number of arguments is not a multiple of 4 or less than 16.
 * @throws TypeError when the least-squares system can't be solved.
 * @see https://github.com/ImageMagick/ImageMagick/blob/7.1.2-38/MagickCore/distort.c GenerateCoefficients(), BilinearForwardDistortion / BilinearReverseDistortion
 * @internal
 */
export function bilinearCoefficients(
  controlPoints: number[],
  forward: boolean,
  name: string
): number[] {
  if (controlPoints.length % 4 !== 0 || controlPoints.length < 16) {
    throw new InvalidArgumentsLength(
      `${name}: require at least 4 CPs: number of arguments must be multiple of 4 and at least 16 arguments ` +
        `(4 control points) expected. ${controlPoints.length} arguments given.`
    );
  }

  const cpX = forward ? 0 : 2;
  const cpValues = forward ? 2 : 0;
  const leastSquares = new LeastSquares(4, 2);

  for (let i = 0; i < controlPoints.length; i += 4) {
    const x = controlPoints[i + cpX];
    const y = controlPoints[i + cpX + 1];
    leastSquares.addTerms(
      [x, y, x * y, 1],
      [controlPoints[i + cpValues], controlPoints[i + cpValues + 1]]
    );
  }

  const vectors = leastSquares.solve();

  return [
    vectors[0][0],
    vectors[0][1],
    vectors[0][2],
    vectors[0][3],
    vectors[1][0],
    vectors[1][1],
    vectors[1][2],
    vectors[1][3],
  ];
}
