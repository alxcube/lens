import { InvalidArgument } from "../../../exception";
import { Viewport } from "../../../pixel-accessor";
import type { Point } from "../../../types";
import { perceptibleReciprocal } from "../../../utils";
import type {
  EwaReversePixelMapper,
  PartialDerivatives,
} from "../../EwaReversePixelMapper";
import type { BestFitReversePixelMapper } from "../../BestFitReversePixelMapper";
import type { OutputViewportAwareReversePixelMapper } from "../../OutputViewportAwareReversePixelMapper";
import type { PolarCoefficients } from "./polarCoefficients";

/**
 * DePolar distortion (polar to Cartesian view), the reverse of
 * {@link Polar}: the rings around the centre become the destination rows
 * (`Rmin` at the top, `Rmax` at the bottom), and the angles become the
 * destination columns.
 *
 * The best-fit viewport is IM's: at `(0, 0)`, `ceil(Rmax - Rmin)` rows high
 * and as wide as the circumference at the middle radius
 * `ceil((Rmax - Rmin) * (EndAngle - StartAngle) / 2)`; calling
 * {@link getBestFitViewport} rescales the mapping to that size. Without a
 * best fit the destination has the size of the source image.
 *
 * Like IM, the mapping ignores the output viewport offset: output pixels are
 * mapped relative to the output image origin (see {@link setOutputViewport}),
 * so a user-provided viewport offset only moves the output image.
 *
 * Like IM, the partial derivatives are the identity: EWA resampling does no
 * area filtering for this distortion (IM suggests supersampling instead).
 *
 * @see https://imagemagick.org/Usage/distorts/#depolar DePolar distortion at ImageMagick docs
 * @see https://github.com/ImageMagick/ImageMagick/blob/7.1.2-38/MagickCore/distort.c DistortImage(), DePolarDistortion at ImageMagick source
 */
export class DePolar
  implements
    EwaReversePixelMapper,
    BestFitReversePixelMapper,
    OutputViewportAwareReversePixelMapper
{
  /**
   * @inheritDoc
   */
  readonly isConstantPartialDerivatives = true;

  /**
   * Outer radius (IM coefficient 0).
   */
  readonly c0: number;

  /**
   * Inner radius (IM coefficient 1).
   */
  readonly c1: number;

  /**
   * Centre X (IM coefficient 2).
   */
  readonly c2: number;

  /**
   * Centre Y (IM coefficient 3).
   */
  readonly c3: number;

  /**
   * Start angle in radians (IM coefficient 4).
   */
  readonly c4: number;

  /**
   * End angle in radians (IM coefficient 5).
   */
  readonly c5: number;

  /**
   * Destination column to angle ratio (IM coefficient 6). Rescaled by
   * {@link getBestFitViewport}.
   */
  c6: number;

  /**
   * Destination row to radius ratio (IM coefficient 7). Rescaled by
   * {@link getBestFitViewport}.
   */
  c7: number;

  /**
   * Output viewport origin, subtracted from output coordinates (IM ignores
   * all destination virtual offsets for DePolar).
   */
  private outputX = 0;

  /**
   * Output viewport origin Y.
   */
  private outputY = 0;

  /**
   * DePolar constructor.
   *
   * @param viewport Source image viewport.
   * @param coeffs Sanitised arguments `[Rmax, Rmin, CenterX, CenterY,
   * StartAngle, EndAngle]` (angles in radians).
   */
  constructor(viewport: Viewport, coeffs: Readonly<PolarCoefficients>) {
    [this.c0, this.c1, this.c2, this.c3, this.c4, this.c5] = coeffs;
    this.c6 = (this.c5 - this.c4) / viewport.getWidth();
    this.c7 = (this.c0 - this.c1) / viewport.getHeight();
  }

  /**
   * @inheritDoc
   */
  reverseMap(x: number, y: number): Point {
    // Polar to Cartesian
    const a = (x - this.outputX) * this.c6 + this.c4;
    const r = (y - this.outputY) * this.c7 + this.c1;
    return [r * Math.sin(a) + this.c2, r * Math.cos(a) + this.c3];
  }

  /**
   * @inheritDoc
   */
  getValidity(): 1 {
    return 1;
  }

  /**
   * Returns the identity, as IM never scales its resample filter for
   * DePolar ("derivatives are useless - better to use SuperSampling").
   *
   * @inheritDoc
   */
  getPartialDerivatives(): PartialDerivatives {
    return [1, 0, 0, 1];
  }

  /**
   * Returns IM's DePolar output geometry, which is exact (not enlarged) so
   * the result tiles for a DePolar-Polar round trip, and rescales the
   * mapping to it.
   *
   * @inheritDoc
   * @throws InvalidArgument when the computed width or height is less than
   * one pixel (an end angle below the start angle). IM fails without a
   * message there and returns the source image unchanged.
   */
  /**
   * Remembers the output viewport origin: like IM, DePolar maps output pixels
   * relative to the output image origin and ignores its offset.
   *
   * @param viewport
   */
  setOutputViewport(viewport: Viewport): void {
    this.outputX = viewport.x1;
    this.outputY = viewport.y1;
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  getBestFitViewport(viewport: Viewport): Viewport {
    const height = Math.ceil(this.c0 - this.c1);
    const width = Math.ceil((this.c0 - this.c1) * (this.c5 - this.c4) * 0.5);
    if (!(width >= 1 && height >= 1)) {
      throw new InvalidArgument(
        `DePolar : best-fit output size ${width}x${height} is empty`
      );
    }
    // correct scaling factors relative to new size
    this.c6 = (this.c5 - this.c4) * perceptibleReciprocal(width);
    this.c7 = (this.c0 - this.c1) * perceptibleReciprocal(height);
    return new Viewport(0, 0, width - 1, height - 1);
  }
}
