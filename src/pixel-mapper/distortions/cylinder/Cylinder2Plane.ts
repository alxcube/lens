import { InvalidArgument } from "../../../exception";
import { Viewport } from "../../../pixel-accessor";
import type { Point } from "../../../types";
import type {
  EwaReversePixelMapper,
  PartialDerivatives,
} from "../../EwaReversePixelMapper";
import type { BestFitReversePixelMapper } from "../../BestFitReversePixelMapper";

/**
 * Cylinder2Plane distortion: the source image is taken as wrapped around a
 * cylinder (its width covering the field of view angle), and is projected
 * from the cylinder axis onto the flat plane that touches the cylinder at
 * the centre of distortion. Corrects a panorama or a photo of a label on a
 * bottle; the reverse of {@link Plane2Cylinder}.
 *
 * The cylinder radius is `sourceWidth / fov`. The centre of distortion is the
 * source image centre (including its viewport offset) in both images; nothing
 * is invalid, destination pixels beyond the source map outside it, so the
 * virtual pixel method gives their colour.
 *
 * Calling {@link getBestFitViewport} also changes the mapping, as in
 * ImageMagick: the best-fit viewport is IM's exact geometry at `(0, 0)`, and
 * the destination centre of distortion moves to its centre.
 *
 * @see https://imagemagick.org/Usage/distorts/#cylinder2plane Cylinder2Plane distortion at ImageMagick docs
 * @see https://github.com/ImageMagick/ImageMagick/blob/7.1.2-38/MagickCore/distort.c DistortImage(), Cylinder2PlaneDistortion at ImageMagick source
 */
export class Cylinder2Plane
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
   * Cylinder radius, `sourceWidth / fov` (IM coefficient 1).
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
   * Cylinder2Plane constructor.
   *
   * @param viewport Source image viewport.
   * @param fov Field of view across the source width, in radians, as
   * returned by the factory's argument validation (`(0, 160]` degrees).
   */
  constructor(viewport: Viewport, fov: number) {
    this.c0 = fov;
    // image is curved around cylinder, so FOV angle (in radians) scales
    // directly to image X coordinate, according to its radius.
    this.c1 = viewport.getWidth() / fov;
    this.c2 = viewport.getWidth() / 2 + viewport.x1;
    this.c3 = viewport.getHeight() / 2 + viewport.y1;
    this.c4 = this.c2;
    this.c5 = this.c3; // assuming image size is the same
  }

  /**
   * @inheritDoc
   */
  reverseMap(x: number, y: number): Point {
    // relative to center of distortion
    const dx = (x - this.c4) / this.c1; // x' = x/r
    const ax = Math.atan(dx); // aa = atan(x/r) = u/r
    const cx = Math.cos(ax); // cx = cos(atan(x/r)) = 1/sqrt(x^2+u^2)
    return [
      this.c1 * ax + this.c2, // u = r*atan(x/r)
      (y - this.c5) * cx + this.c3, // v = y*cos(u/r)
    ];
  }

  /**
   * @inheritDoc
   */
  getValidity(): 1 {
    return 1;
  }

  /**
   * Returns IM's partial derivatives
   * `[1/(1+x'^2), 0, -x'*v*cx^2/r, cx]`, with `x' = x/r`,
   * `cx = cos(atan(x'))` and `v` relative to the source centre. `cx` is
   * computed as `1/sqrt(1+x'^2)`, which is the same value without the
   * trigonometric calls.
   *
   * @inheritDoc
   */
  getPartialDerivatives(x: number, y: number): PartialDerivatives {
    const dx = (x - this.c4) / this.c1;
    const cx2 = 1 / (1 + dx * dx); // cx*cx = 1/(1+x'^2)
    const cx = Math.sqrt(cx2);
    const sy = (y - this.c5) * cx;
    return [cx2, 0, (-dx * sy * cx2) / this.c1, cx];
  }

  /**
   * Returns IM's exact Cylinder2Plane geometry at `(0, 0)`:
   * `ceil(2r * tan(fov/2))` wide and `ceil(2 * centreY / cos(fov/2))` high
   * (`centreY` includes the source viewport offset, as in IM), and moves the
   * destination centre of distortion to its centre, so that the distortion
   * can be reversed with {@link Plane2Cylinder}. This changes the mapping.
   *
   * @inheritDoc
   * @throws InvalidArgument when the computed height is less than one pixel
   * (a source viewport offset far above the origin). IM fails without a
   * message there and returns the source image unchanged.
   */
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  getBestFitViewport(viewport: Viewport): Viewport {
    const width = Math.ceil(2 * this.c1 * Math.tan(this.c0 / 2));
    const height = Math.ceil((2 * this.c3) / Math.cos(this.c0 / 2));
    if (!(width >= 1 && height >= 1)) {
      throw new InvalidArgument(
        `Cylinder2Plane : best-fit output size ${width}x${height} is empty`
      );
    }
    // correct center of distortion relative to new size
    this.c4 = width / 2;
    this.c5 = height / 2;
    return new Viewport(0, 0, width - 1, height - 1);
  }
}
