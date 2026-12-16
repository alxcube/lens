import { M_PI2 } from "../../../constants";
import { InvalidArgument } from "../../../exception";
import { Viewport } from "../../../pixel-accessor";
import type { Point } from "../../../types";
import { perceptibleReciprocal } from "../../../utils";
import type {
  EwaReversePixelMapper,
  PartialDerivatives,
} from "../../EwaReversePixelMapper";
import type { BestFitReversePixelMapper } from "../../BestFitReversePixelMapper";

/**
 * Plane2Cylinder distortion: the source image is taken as a flat plane that
 * touches a cylinder at the centre of distortion, and is projected from the
 * cylinder axis onto the cylinder, which is then unrolled. The source width
 * covers the field of view angle. Gives a panorama-like or "wrapped around a
 * bottle" look; the reverse of {@link Cylinder2Plane}.
 *
 * The cylinder radius is `sourceWidth / (2 * tan(fov / 2))`. The centre of
 * distortion is the source image centre (including its viewport offset) in
 * both images.
 *
 * Destination columns more than a quarter of the cylinder circumference
 * (`r * PI/2`) away from the centre would see the plane behind the viewer:
 * like IM, {@link getValidity} marks them invalid (matte colour), with a
 * one output pixel wide anti-aliased band at the horizon.
 *
 * Calling {@link getBestFitViewport} also changes the mapping, as in
 * ImageMagick: the best-fit viewport is IM's exact geometry at `(0, 0)`, and
 * the destination centre of distortion moves to its centre.
 *
 * @see https://imagemagick.org/Usage/distorts/#plane2cylinder Plane2Cylinder distortion at ImageMagick docs
 * @see https://github.com/ImageMagick/ImageMagick/blob/7.1.2-38/MagickCore/distort.c DistortImage(), Plane2CylinderDistortion at ImageMagick source
 */
export class Plane2Cylinder
  implements EwaReversePixelMapper, BestFitReversePixelMapper
{
  /**
   * @inheritDoc
   */
  readonly isConstantPartialDerivatives = false;

  /**
   * Field of view across the source width, in radians (IM coefficient 0).
   */
  readonly c0: number;

  /**
   * Cylinder radius, `sourceWidth / (2 * tan(fov / 2))` (IM coefficient 1).
   */
  readonly c1: number;

  /**
   * Source centre of distortion X (IM coefficient 2).
   */
  readonly c2: number;

  /**
   * Source centre of distortion Y (IM coefficient 3).
   */
  readonly c3: number;

  /**
   * Destination centre of distortion X (IM coefficient 4). Moved to the
   * centre of the best-fit viewport by {@link getBestFitViewport}.
   */
  c4: number;

  /**
   * Destination centre of distortion Y (IM coefficient 5). Moved to the
   * centre of the best-fit viewport by {@link getBestFitViewport}.
   */
  c5: number;

  /**
   * The horizon: `r * PI/2`, the largest valid distance from the
   * destination centre column.
   */
  private readonly horizon: number;

  /**
   * Plane2Cylinder constructor.
   *
   * @param viewport Source image viewport.
   * @param fov Field of view across the source width, in radians, as
   * returned by the factory's argument validation (`(0, 160]` degrees).
   */
  constructor(viewport: Viewport, fov: number) {
    this.c0 = fov;
    // radius is distance away from an image with this angular FOV
    this.c1 = viewport.getWidth() / (2 * Math.tan(fov / 2));
    this.c2 = viewport.getWidth() / 2 + viewport.x1;
    this.c3 = viewport.getHeight() / 2 + viewport.y1;
    this.c4 = this.c2;
    this.c5 = this.c3; // assuming image size is the same
    this.horizon = this.c1 * M_PI2;
  }

  /**
   * @inheritDoc
   */
  reverseMap(x: number, y: number): Point {
    // relative to center of distortion
    const dx = (x - this.c4) / this.c1; // x' = x/r
    const cx = perceptibleReciprocal(Math.cos(dx)); // cx = 1/cos(x/r)
    return [
      this.c1 * Math.tan(dx) + this.c2, // u = r * tan(x/r)
      (y - this.c5) * cx + this.c3, // v = y / cos(x/r)
    ];
  }

  /**
   * Returns IM's validity: `(r * PI/2 - |x|) / scaling + 0.5`, with `x`
   * relative to the destination centre. It is below 0 behind the horizon
   * (matte colour), between 0 and 1 in the one output pixel wide band at
   * the horizon (blended with the matte colour), and above 1 elsewhere.
   *
   * @inheritDoc
   */
  getValidity(x: number, y: number, scaling: number): number {
    // horizon of a infinite Virtual-Pixel Plane
    return (this.horizon - Math.abs(x - this.c4)) / scaling + 0.5;
  }

  /**
   * Returns IM's partial derivatives `[cx^2, 0, v*cx/r, cx]`, with
   * `cx = 1/cos(x/r)` and `v` relative to the source centre. Ported as is:
   * the exact `dv/dx` is `v*tan(x/r)/r` (IM's term is larger by
   * `1/sin(x/r)`), which only changes the shear of the EWA ellipse away
   * from the centre row.
   *
   * @inheritDoc
   */
  getPartialDerivatives(x: number, y: number): PartialDerivatives {
    const cx = perceptibleReciprocal(Math.cos((x - this.c4) / this.c1));
    const sy = (y - this.c5) * cx;
    return [cx * cx, 0, (sy * cx) / this.c1, cx];
  }

  /**
   * Returns IM's exact Plane2Cylinder geometry at `(0, 0)`:
   * `ceil(fov * r)` wide and `floor(2 * centreY)` high (`centreY` includes
   * the source viewport offset, as in IM), and moves the destination centre
   * of distortion to its centre, so that the distortion can be reversed with
   * {@link Cylinder2Plane}. This changes the mapping.
   *
   * @inheritDoc
   * @throws InvalidArgument when the computed height is less than one pixel
   * (a source viewport offset far above the origin). IM fails without a
   * message there and returns the source image unchanged.
   */
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  getBestFitViewport(viewport: Viewport): Viewport {
    const width = Math.ceil(this.c0 * this.c1); // FOV * radius
    const height = Math.floor(2 * this.c3); // input image height
    if (!(width >= 1 && height >= 1)) {
      throw new InvalidArgument(
        `Plane2Cylinder : best-fit output size ${width}x${height} is empty`
      );
    }
    // correct center of distortion relative to new size
    this.c4 = width / 2;
    this.c5 = height / 2;
    return new Viewport(0, 0, width - 1, height - 1);
  }
}
