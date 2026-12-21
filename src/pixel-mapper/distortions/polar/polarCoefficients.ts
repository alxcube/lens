import { Viewport } from "../../../pixel-accessor";
import { M_2PI, MAGICK_EPSILON } from "../../../constants";
import { InvalidArgument, InvalidArgumentsLength } from "../../../exception";
import { degreesToRadians } from "../../../utils";

/**
 * Polar and DePolar distortion arguments:
 * `[Rmax, Rmin, CenterX, CenterY, StartAngle, EndAngle]`, all optional, but
 * the centre needs both coordinates (3 arguments are an error).
 *
 * * `Rmax`: outer radius. `0` (default) fits the image: the distance from
 *   the centre to the closest image edge. `-1` uses the distance to the
 *   furthest image corner.
 * * `Rmin`: inner radius, default `0`.
 * * `CenterX, CenterY`: centre of the polar coordinates, in image
 *   coordinates. Default: the centre of the source image, including its
 *   viewport offset.
 * * `StartAngle, EndAngle`: angle range in degrees, measured from the
 *   downward direction (0 is down, 90 is right). Default: `-180` to `180`.
 *   With only the start angle, or equal angles, the range is a full circle
 *   from the start angle.
 *
 * Like ImageMagick, DePolar also accepts 7 or 8 arguments, and ignores
 * the extra two.
 */
export type PolarDistortionArgs =
  | []
  | [number]
  | [number, number]
  | [number, number, number, number]
  | [number, number, number, number, number]
  | [number, number, number, number, number, number];

/**
 * Sanitised Polar / DePolar arguments, ImageMagick's coefficients 0 to 5:
 * `[Rmax, Rmin, CenterX, CenterY, StartAngle, EndAngle]`, angles in radians.
 * @internal
 */
export type PolarCoefficients = [
  number,
  number,
  number,
  number,
  number,
  number,
];

/**
 * Converts Polar / DePolar arguments to ImageMagick's coefficients 0 to 5,
 * as GenerateCoefficients() does for PolarDistortion and DePolarDistortion.
 *
 * @param args Distortion arguments, see {@link PolarDistortionArgs}.
 * @param viewport Source image viewport.
 * @param name Distortion name, for error messages.
 * @param maxArgs Maximum number of arguments: 6 for Polar, 8 for DePolar.
 * @throws InvalidArgumentsLength when the number of arguments is 3 or more
 * than `maxArgs`.
 * @throws InvalidArgument when the radii are invalid (Rmax <= 0 after the
 * special values, Rmin < 0, or Rmax <= Rmin).
 * @internal
 */
export function polarCoefficients(
  args: readonly number[],
  viewport: Viewport,
  name: string,
  maxArgs: number
): PolarCoefficients {
  const n = args.length;
  if (n === 3 || n > maxArgs) {
    const expected =
      maxArgs === 6 ? "0, 1, 2, 4, 5 or 6" : "0, 1, 2, 4, 5, 6, 7 or 8";
    throw new InvalidArgumentsLength(
      `${name} : number of arguments (${expected} expected, ${n} given)`
    );
  }

  const pageX = viewport.x1;
  const pageY = viewport.y1;
  const columns = viewport.getWidth();
  const rows = viewport.getHeight();

  // Rmax -  if 0 calculate appropriate value
  let c0 = n >= 1 ? args[0] : 0;
  // Rmin  - usually 0
  const c1 = n >= 2 ? args[1] : 0;
  // Center X,Y
  let c2, c3;
  if (n >= 4) {
    c2 = args[2];
    c3 = args[3];
  } else {
    // center of actual image
    c2 = columns / 2 + pageX;
    c3 = rows / 2 + pageY;
  }
  // Angle from,to - about polar center 0 is downward
  const c4 = n >= 5 ? degreesToRadians(args[4]) : -Math.PI;
  let c5 = n >= 6 ? degreesToRadians(args[5]) : c4;
  if (Math.abs(c4 - c5) < MAGICK_EPSILON) {
    c5 += M_2PI; // same angle is a full circle
  }

  // if radius 0 or negative,  its a special value...
  if (c0 < MAGICK_EPSILON) {
    // Use closest edge  if radius == 0
    if (Math.abs(c0) < MAGICK_EPSILON) {
      c0 = Math.min(Math.abs(c2 - pageX), Math.abs(c3 - pageY));
      c0 = Math.min(c0, Math.abs(c2 - pageX - columns));
      c0 = Math.min(c0, Math.abs(c3 - pageY - rows));
    }
    // furthest diagonal if radius == -1
    if (Math.abs(-1 - c0) < MAGICK_EPSILON) {
      let rx = c2 - pageX;
      let ry = c3 - pageY;
      c0 = rx * rx + ry * ry;
      ry = c3 - pageY - rows;
      c0 = Math.max(c0, rx * rx + ry * ry);
      rx = c2 - pageX - columns;
      c0 = Math.max(c0, rx * rx + ry * ry);
      ry = c3 - pageY;
      c0 = Math.max(c0, rx * rx + ry * ry);
      c0 = Math.sqrt(c0);
    }
  }

  // IF Rmax <= 0 or Rmin < 0 OR Rmax < Rmin, THEN error
  if (c0 < MAGICK_EPSILON || c1 < -MAGICK_EPSILON || c0 - c1 < MAGICK_EPSILON) {
    throw new InvalidArgument(`${name} : Invalid Radius`);
  }

  return [c0, c1, c2, c3, c4, c5];
}
