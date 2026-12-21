import { M_2PI, MAGICK_EPSILON } from "../../../constants";
import { Viewport } from "../../../pixel-accessor";
import type { Point } from "../../../types";
import type {
  EwaReversePixelMapper,
  PartialDerivatives,
} from "../../EwaReversePixelMapper";
import type { BestFitReversePixelMapper } from "../../BestFitReversePixelMapper";
import type { PolarCoefficients } from "./polarCoefficients";

/**
 * Polar distortion (Cartesian to polar view): the source image rows become
 * rings around the centre, and its columns become angles. The top row of the
 * source is at `Rmin`, the bottom row at `Rmax`, the source centre column at
 * the middle of the angle range.
 *
 * Nothing is invalid: destination pixels outside `Rmin..Rmax` or outside the
 * angle range map outside the source image, so the virtual pixel method gives
 * their colour.
 *
 * Calling {@link getBestFitViewport} also changes the mapping, as in
 * ImageMagick: with fewer than 2 arguments the best-fit centre is moved to
 * the origin `(0, 0)`.
 *
 * @see https://imagemagick.org/Usage/distorts/#polar Polar distortion at ImageMagick docs
 * @see https://github.com/ImageMagick/ImageMagick/blob/7.1.2-38/MagickCore/distort.c DistortImage(), PolarDistortion at ImageMagick source
 */
export class Polar implements EwaReversePixelMapper, BestFitReversePixelMapper {
  /**
   * @inheritDoc
   */
  readonly isConstantPartialDerivatives = false;

  /**
   * Outer radius (IM coefficient 0).
   */
  readonly c0: number;

  /**
   * Inner radius (IM coefficient 1).
   */
  readonly c1: number;

  /**
   * Centre X (IM coefficient 2). Set to 0 by {@link getBestFitViewport} when
   * fewer than 2 arguments were given.
   */
  c2: number;

  /**
   * Centre Y (IM coefficient 3). Set to 0 by {@link getBestFitViewport} when
   * fewer than 2 arguments were given.
   */
  c3: number;

  /**
   * Start angle in radians (IM coefficient 4).
   */
  readonly c4: number;

  /**
   * End angle in radians (IM coefficient 5).
   */
  readonly c5: number;

  /**
   * Angle to source column ratio (IM coefficient 6).
   */
  readonly c6: number;

  /**
   * Radius to source row ratio (IM coefficient 7).
   */
  readonly c7: number;

  /**
   * Angle of the source centre column: the middle of the angle range.
   */
  private readonly centreAngle: number;

  /**
   * Source X of the centre column: half the source width plus its offset.
   */
  private readonly sourceCentreX: number;

  /**
   * Source Y offset.
   */
  private readonly sourceY: number;

  /**
   * `c6 / 2PI`, for the angular partial derivative.
   */
  private readonly c6Over2Pi: number;

  /**
   * Angular partial derivative at the centre: twice the output image width,
   * as in IM (the source width, or the best-fit width once
   * {@link getBestFitViewport} was called).
   */
  private centreDu: number;

  /**
   * Polar constructor.
   *
   * @param viewport Source image viewport.
   * @param coeffs Sanitised arguments `[Rmax, Rmin, CenterX, CenterY,
   * StartAngle, EndAngle]` (angles in radians).
   * @param centreAtOriginOnBestFit Whether {@link getBestFitViewport} moves
   * the centre to the origin, as IM does when fewer than 2 arguments are
   * given.
   */
  constructor(
    viewport: Viewport,
    coeffs: Readonly<PolarCoefficients>,
    private readonly centreAtOriginOnBestFit = false
  ) {
    [this.c0, this.c1, this.c2, this.c3, this.c4, this.c5] = coeffs;
    const columns = viewport.getWidth();
    this.c6 = columns / (this.c5 - this.c4);
    this.c7 = viewport.getHeight() / (this.c0 - this.c1);
    this.centreAngle = (this.c4 + this.c5) / 2;
    this.sourceCentreX = columns / 2 + viewport.x1;
    this.sourceY = viewport.y1;
    this.c6Over2Pi = this.c6 / M_2PI;
    this.centreDu = columns * 2;
  }

  /**
   * @inheritDoc
   */
  reverseMap(x: number, y: number): Point {
    // 2D Cartesian to Polar View
    const dx = x - this.c2;
    const dy = y - this.c3;
    let u = (Math.atan2(dx, dy) - this.centreAngle) / M_2PI;
    u -= Math.round(u);
    u *= M_2PI; // angle - relative to centerline
    const v = Math.hypot(dx, dy); // radius

    // now finish mapping radius/angle to source x,y coords
    return [
      u * this.c6 + this.sourceCentreX,
      (v - this.c1) * this.c7 + this.sourceY,
    ];
  }

  /**
   * @inheritDoc
   */
  getValidity(): 1 {
    return 1;
  }

  /**
   * Returns the partial derivatives, as IM does: the scaling vectors map the
   * dR and dA vectors, which gives an orthogonal ellipse. Like IM, the
   * angular term is `c6 / (2PI * r)`.
   *
   * @inheritDoc
   */
  getPartialDerivatives(x: number, y: number): PartialDerivatives {
    const r = Math.hypot(x - this.c2, y - this.c3);
    if (r > MAGICK_EPSILON) {
      return [this.c6Over2Pi / r, 0, 0, this.c7];
    }
    return [this.centreDu, 0, 0, this.c7];
  }

  /**
   * Returns the square around the outer circle, as IM does. With fewer than
   * 2 arguments, IM moves the centre to the origin first, and so does this
   * method: it changes the mapping.
   *
   * @inheritDoc
   */
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  getBestFitViewport(viewport: Viewport): Viewport {
    if (this.centreAtOriginOnBestFit) {
      this.c2 = this.c3 = 0;
    }
    const vp = new Viewport(
      this.c2 - this.c0,
      this.c3 - this.c0,
      this.c2 + this.c0,
      this.c3 + this.c0
    ).fixBounds();
    this.centreDu = vp.getWidth() * 2;
    return vp;
  }
}
