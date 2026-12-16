import { Viewport } from "../../../pixel-accessor";
import { InvalidArgumentsLength } from "../../../exception";

/**
 * Barrel and BarrelInverse distortion arguments, by number of arguments:
 *
 * * 3: `[A, B, C]`
 * * 4: `[A, B, C, D]`
 * * 5: `[A, B, C, X, Y]`
 * * 6: `[A, B, C, D, X, Y]`
 * * 8: `[Ax, Bx, Cx, Dx, Ay, By, Cy, Dy]`
 * * 10: `[Ax, Bx, Cx, Dx, Ay, By, Cy, Dy, X, Y]`
 *
 * `A`, `B`, `C`, `D` are the coefficients of the radial polynomial, with the
 * radius normalised to half the smaller of the source image width and height.
 * `D` defaults to `1 - (A + B + C)`, which keeps the size of the image at that
 * radius. With 8 or 10 arguments, the X and Y axes have their own
 * coefficients. `X, Y` is the centre of the distortion, in image coordinates
 * (default: the centre of the source image, including its viewport offset).
 */
export type BarrelDistortionArgs =
  | [number, number, number]
  | [number, number, number, number]
  | [number, number, number, number, number]
  | [number, number, number, number, number, number]
  | [number, number, number, number, number, number, number, number]
  | [
      number,
      number,
      number,
      number,
      number,
      number,
      number,
      number,
      number,
      number,
    ];

/**
 * Converts Barrel / BarrelInverse arguments to the 10 de-normalised (pixel
 * scale) coefficients `[Ax, Bx, Cx, Dx, Ay, By, Cy, Dy, Xc, Yc]`, as
 * ImageMagick's GenerateCoefficients() does.
 *
 * @param args Distortion arguments, see {@link BarrelDistortionArgs}.
 * @param viewport Source image viewport. Its size gives the normalisation
 * radius, its centre the default centre of the distortion.
 * @param name Distortion name, for the error message.
 * @throws InvalidArgumentsLength when the number of arguments is not 3, 4, 5, 6, 8 or 10.
 * @internal
 */
export function barrelCoefficients(
  args: readonly number[],
  viewport: Viewport,
  name: string
): number[] {
  const n = args.length;
  // sanity check  number of args must = 3,4,5,6,8,10 or error
  if (n < 3 || n === 7 || n === 9 || n > 10) {
    throw new InvalidArgumentsLength(
      `${name} : number of arguments (3, 4, 5, 6, 8 or 10 expected, ${n} given)`
    );
  }

  // Radius de-normalization scaling factor
  const rscale = 2 / Math.min(viewport.getWidth(), viewport.getHeight());
  const rscale2 = rscale * rscale;
  const rscale3 = Math.pow(rscale, 3);

  // A,B,C,D coefficients
  const c0 = args[0];
  const c1 = args[1];
  const c2 = args[2];
  const c3 = n === 3 || n === 5 ? 1 - c0 - c1 - c2 : args[3];

  // de-normalize the coefficients
  const coeffs = [c0 * rscale3, c1 * rscale2, c2 * rscale, c3, 0, 0, 0, 0];

  // Y coefficients: as given OR same as X coefficients
  if (n >= 8) {
    coeffs[4] = args[4] * rscale3;
    coeffs[5] = args[5] * rscale2;
    coeffs[6] = args[6] * rscale;
    coeffs[7] = args[7];
  } else {
    coeffs[4] = coeffs[0];
    coeffs[5] = coeffs[1];
    coeffs[6] = coeffs[2];
    coeffs[7] = coeffs[3];
  }

  // X,Y Center of Distortion (image coordinates)
  if (n === 5) {
    coeffs.push(args[3], args[4]);
  } else if (n === 6) {
    coeffs.push(args[4], args[5]);
  } else if (n === 10) {
    coeffs.push(args[8], args[9]);
  } else {
    // center of the image provided (image coordinates)
    coeffs.push(
      viewport.getWidth() / 2 + viewport.x1,
      viewport.getHeight() / 2 + viewport.y1
    );
  }

  return coeffs;
}
