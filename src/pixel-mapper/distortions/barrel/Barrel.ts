import { MAGICK_EPSILON } from "../../../constants";
import { InvalidArgument } from "../../../exception";
import type { Point } from "../../../types";
import type {
  EwaReversePixelMapper,
  PartialDerivatives,
} from "../../EwaReversePixelMapper";

/**
 * ImageMagick's MagickSafeReciprocal() (statistic-private.h): 1/x with the
 * magnitude bounded by 1/MagickEpsilon. The sign of x is preserved.
 *
 * @param x
 */
function safeReciprocal(x: number): number {
  const sign = x < 0 ? -1 : 1;
  if (sign * x < MAGICK_EPSILON) {
    return sign / MAGICK_EPSILON;
  }
  return 1 / x;
}

/**
 * Barrel and BarrelInverse distortions (Lens Barrel Distortion Correction):
 * a radial polynomial about the centre (Xc, Yc), with separate coefficients
 * for the X and Y axes. For a destination point at distance `r` from the
 * centre:
 *
 *    fx = Ax*r^3 + Bx*r^2 + Cx*r + Dx
 *    fy = Ay*r^3 + By*r^2 + Cy*r + Dy
 *
 *    Barrel:         u = (x - Xc) * fx + Xc;   v = (y - Yc) * fy + Yc
 *    BarrelInverse:  u = (x - Xc) / fx + Xc;   v = (y - Yc) / fy + Yc
 *
 * The coefficients are de-normalised (pixel scale), as produced by
 * {@link BarrelFactory} and {@link BarrelInverseFactory} from the normalised
 * user arguments. As in ImageMagick, the division of BarrelInverse uses a
 * reciprocal whose magnitude is bounded by 1/MagickEpsilon, and the EWA
 * partial derivatives are computed analytically from the polynomial. Every
 * destination pixel is valid, and there is no best-fit viewport.
 *
 * @see https://imagemagick.org/Usage/distorts/#barrel Barrel distortion at ImageMagick docs
 * @see https://github.com/ImageMagick/ImageMagick/blob/7.1.2-38/MagickCore/distort.c DistortImage(), BarrelDistortion at ImageMagick source
 */
export class Barrel implements EwaReversePixelMapper {
  /**
   * @inheritDoc
   */
  readonly isConstantPartialDerivatives = false;

  /**
   * De-normalised coefficients `[Ax, Bx, Cx, Dx, Ay, By, Cy, Dy, Xc, Yc]`.
   */
  readonly coeffs: readonly number[];

  /**
   * True for BarrelInverse (divide by the polynomial), false for Barrel
   * (multiply by it).
   */
  readonly inverse: boolean;

  // Coefficients cached in fields for the per-pixel code.
  private readonly c0: number;
  private readonly c1: number;
  private readonly c2: number;
  private readonly c3: number;
  private readonly c4: number;
  private readonly c5: number;
  private readonly c6: number;
  private readonly c7: number;
  private readonly c8: number;
  private readonly c9: number;
  // Derivative polynomial coefficients: 3*A and 2*B per axis.
  private readonly c0x3: number;
  private readonly c1x2: number;
  private readonly c4x3: number;
  private readonly c5x2: number;
  // Partial derivatives at the centre (r == 0): D, or 1/D for the inverse.
  private readonly centreFx: number;
  private readonly centreFy: number;

  /**
   * Barrel constructor.
   *
   * @param coeffs De-normalised coefficients `[Ax, Bx, Cx, Dx, Ay, By, Cy, Dy, Xc, Yc]`.
   * @param inverse True for BarrelInverse, false (default) for Barrel.
   * @throws InvalidArgument when fewer than 10 coefficients are given.
   */
  constructor(coeffs: readonly number[], inverse = false) {
    if (coeffs.length < 10) {
      throw new InvalidArgument(
        `Barrel requires 10 coefficients, ${coeffs.length} given`
      );
    }
    this.inverse = inverse;
    this.c0 = coeffs[0];
    this.c1 = coeffs[1];
    this.c2 = coeffs[2];
    this.c3 = coeffs[3];
    this.c4 = coeffs[4];
    this.c5 = coeffs[5];
    this.c6 = coeffs[6];
    this.c7 = coeffs[7];
    this.c8 = coeffs[8];
    this.c9 = coeffs[9];
    this.c0x3 = 3 * this.c0;
    this.c1x2 = 2 * this.c1;
    this.c4x3 = 3 * this.c4;
    this.c5x2 = 2 * this.c5;
    this.centreFx = inverse ? safeReciprocal(this.c3) : this.c3;
    this.centreFy = inverse ? safeReciprocal(this.c7) : this.c7;
    this.coeffs = [
      this.c0,
      this.c1,
      this.c2,
      this.c3,
      this.c4,
      this.c5,
      this.c6,
      this.c7,
      this.c8,
      this.c9,
    ];
  }

  /**
   * @inheritDoc
   */
  reverseMap(x: number, y: number): Point {
    // Radial Polynomial Distortion (de-normalized)
    const dx = x - this.c8;
    const dy = y - this.c9;
    const r = Math.sqrt(dx * dx + dy * dy);
    if (r > MAGICK_EPSILON) {
      let fx = ((this.c0 * r + this.c1) * r + this.c2) * r + this.c3;
      let fy = ((this.c4 * r + this.c5) * r + this.c6) * r + this.c7;
      if (this.inverse) {
        fx = safeReciprocal(fx);
        fy = safeReciprocal(fy);
      }
      return [dx * fx + this.c8, dy * fy + this.c9];
    }
    // The source and destination pixels match when r == 0.
    return [x, y];
  }

  /**
   * Returns 1: every destination pixel has a source pixel.
   *
   * @inheritDoc
   */
  getValidity(): 1 {
    return 1;
  }

  /**
   * @inheritDoc
   */
  getPartialDerivatives(x: number, y: number): PartialDerivatives {
    const dx = x - this.c8;
    const dy = y - this.c9;
    const r = Math.sqrt(dx * dx + dy * dy);
    if (r > MAGICK_EPSILON) {
      let fx = ((this.c0 * r + this.c1) * r + this.c2) * r + this.c3;
      let fy = ((this.c4 * r + this.c5) * r + this.c6) * r + this.c7;
      let gx = ((this.c0x3 * r + this.c1x2) * r + this.c2) / r;
      let gy = ((this.c4x3 * r + this.c5x2) * r + this.c6) / r;
      // adjust functions and scaling for 'inverse' form
      if (this.inverse) {
        fx = safeReciprocal(fx);
        fy = safeReciprocal(fy);
        gx *= -fx * fx;
        gy *= -fy * fy;
      }
      const dxdy = dx * dy;
      return [gx * dx * dx + fx, gx * dxdy, gy * dxdy, gy * dy * dy + fy];
    }
    // Special handling to avoid divide by zero when r == 0
    return [this.centreFx, 0, 0, this.centreFy];
  }
}
