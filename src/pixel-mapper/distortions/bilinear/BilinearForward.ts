import { MAGICK_EPSILON } from "../../../constants";
import { InvalidArgument } from "../../../exception";
import type { Point } from "../../../types";
import type {
  EwaReversePixelMapper,
  PartialDerivatives,
} from "../../EwaReversePixelMapper";
import type { ForwardPixelMapper } from "../../ForwardPixelMapper";

/**
 * Bilinear Forward Mapped Distortion.
 *
 * The coefficients map the source image to the destination image:
 *
 *    i = c0*x + c1*y + c2*x*y + c3;
 *    j = c4*x + c5*y + c6*x*y + c7;
 *
 * where i,j are in the destination image, NOT the source.
 *
 * Reverse Pixel mapping however needs to use reverse of these functions,
 * which resolves down to solving a quadratic per pixel:
 *
 *    c8 = c0*c5-c1*c4;
 *    c9 = 2*(c2*c5-c1*c6);   // '2*a' in the quadratic formula
 *
 *    i = i - c3;   j = j - c7;
 *    b = c6*i - c2*j + c8;   // So that   a*y^2 + b*y + c == 0
 *    c = c4*i -  c0*j;       // y = ( -b +- sqrt(bb - 4ac) ) / (2*a)
 *
 *    r = b*b - c9*(c+c);
 *    if ( c9 != 0 )
 *      y = ( -b + sqrt(r) ) / c9;
 *    else
 *      y = -c/b;
 *
 *    x = ( i - c1*y) / ( c0 + c2*y );
 *
 * NB: if 'r' is negative there is no solution, and the pixel is invalid
 * (gets the matte color). As in ImageMagick, the positive square root is
 * always used, there is no horizon anti-aliasing, and parts of the source
 * image that become flipped, flopped or cross over themselves are not
 * handled.
 *
 * ImageMagick doesn't compute scaling vectors for this distortion: EWA
 * resampling uses the filter's unscaled unit circle for every pixel. Lens does
 * the same by returning constant identity partial derivatives. With
 * supersampling Lens scales that circle by the output scaling, ImageMagick
 * (`-set option:distort:scale`) doesn't.
 *
 * @see https://imagemagick.org/Usage/distorts/#bilinear Bilinear distortion at ImageMagick docs
 * @see https://github.com/ImageMagick/ImageMagick/blob/7.1.2-38/MagickCore/distort.c DistortImage(), BilinearForwardDistortion at ImageMagick source
 */
export class BilinearForward
  implements EwaReversePixelMapper, ForwardPixelMapper
{
  /**
   * @inheritDoc
   */
  readonly isConstantPartialDerivatives = true;

  /**
   * Coefficients [c0, ..., c9]: the forward bilinear equations (c0..c7) and
   * the precomputed reverse mapping constants c8 and c9.
   */
  readonly coeffs: readonly number[];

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
  private readonly isQuadratic: boolean;

  // Result of the last solved pixel, reused by reverseMap() after
  // getValidity() for the same coordinates, so the quadratic is solved once.
  private lastX = NaN;
  private lastY = NaN;
  private lastU = 0;
  private lastV = 0;
  private lastValidity = 0;

  /**
   * BilinearForward constructor.
   *
   * @param coeffs Forward bilinear coefficients [c0, ..., c7]
   * (i = c0*u + c1*v + c2*u*v + c3, j = c4*u + c5*v + c6*u*v + c7),
   * optionally followed by c8, c9 (which are recomputed anyway).
   * @throws InvalidArgument when fewer than 8 coefficients are given.
   */
  constructor(coeffs: readonly number[]) {
    if (coeffs.length < 8) {
      throw new InvalidArgument(
        `BilinearForward requires 8 coefficients, ${coeffs.length} given`
      );
    }
    this.c0 = coeffs[0];
    this.c1 = coeffs[1];
    this.c2 = coeffs[2];
    this.c3 = coeffs[3];
    this.c4 = coeffs[4];
    this.c5 = coeffs[5];
    this.c6 = coeffs[6];
    this.c7 = coeffs[7];
    this.c8 = this.c0 * this.c5 - this.c1 * this.c4;
    this.c9 = 2 * (this.c2 * this.c5 - this.c1 * this.c6);
    this.isQuadratic = Math.abs(this.c9) >= MAGICK_EPSILON;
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
    if (x !== this.lastX || y !== this.lastY) {
      this.solve(x, y);
    }
    return [this.lastU, this.lastV];
  }

  /**
   * Returns 1 where the bilinear equations have a solution, 0 where they
   * don't (negative discriminant, or a degenerate denominator).
   *
   * @inheritDoc
   */
  getValidity(x: number, y: number): number {
    if (x !== this.lastX || y !== this.lastY) {
      this.solve(x, y);
    }
    return this.lastValidity;
  }

  /**
   * Returns constant identity derivatives: ImageMagick doesn't scale the EWA
   * filter for this distortion.
   *
   * @inheritDoc
   */
  getPartialDerivatives(): PartialDerivatives {
    return [1, 0, 0, 1];
  }

  /**
   * Maps a source image point to the destination image with the forward
   * bilinear equations.
   *
   * @inheritDoc
   */
  forwardMap(x: number, y: number): Point {
    const xy = x * y;
    return [
      this.c0 * x + this.c1 * y + this.c2 * xy + this.c3,
      this.c4 * x + this.c5 * y + this.c6 * xy + this.c7,
    ];
  }

  /**
   * Solves the reverse mapping of destination point (x, y), and stores the
   * result in lastU, lastV, lastValidity.
   *
   * @param x
   * @param y
   */
  private solve(x: number, y: number): void {
    this.lastX = x;
    this.lastY = y;
    // s = d: the default is a no-op mapping.
    let sx = x;
    let sy = y;
    const dx = x - this.c3;
    const dy = y - this.c7;
    const b = this.c6 * dx - this.c2 * dy + this.c8;
    let c = this.c4 * dx - this.c0 * dy;
    let validity = 1;

    /* Handle Special degenerate (non-quadratic) case
     * Currently without horizon anti-aliasing */
    // The |b| and |denom| < MagickEpsilon guards below are IM's own
    // (distort.c 7.1.2-38, lines 2670 and 2685), not Lens additions. The
    // -verbose FX equivalent IM prints omits them.
    if (!this.isQuadratic) {
      if (Math.abs(b) < MAGICK_EPSILON) {
        validity = 0;
      } else {
        sy = -c / b;
      }
    } else {
      c = b * b - 2 * this.c9 * c;
      if (c < 0) {
        validity = 0;
      } else {
        sy = (-b + Math.sqrt(c)) / this.c9;
      }
    }

    if (validity > 0) {
      const denom = this.c0 + this.c2 * sy;
      if (Math.abs(denom) < MAGICK_EPSILON) {
        validity = 0;
      } else {
        sx = (dx - this.c1 * sy) / denom;
      }
    }

    this.lastU = sx;
    this.lastV = sy;
    this.lastValidity = validity;
  }
}
