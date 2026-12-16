import { MAGICK_EPSILON } from "../../../constants";
import { InvalidArgument, InvalidArgumentsLength } from "../../../exception";
import type { Point } from "../../../types";
import type {
  EwaReversePixelMapper,
  PartialDerivatives,
} from "../../EwaReversePixelMapper";

/**
 * Default Shepards power (ImageMagick `-define shepards:power`): inverse
 * squared distance weighting.
 */
export const SHEPARDS_DEFAULT_POWER = 2;

/**
 * Shepards distortion (Shepard's method, inverse distance weighted
 * displacement): every control point moves the destination image around it
 * by its own displacement `(u - x, v - y)`, and the displacement of any other
 * destination point is the average of all control point displacements,
 * weighted by the inverse distance to each control point raised to `power`:
 *
 *    w_k = 1 / max(1, ((x - x_k)^2 + (y - y_k)^2)^(power / 2))
 *    u = x + sum(w_k * (u_k - x_k)) / sum(w_k)
 *    v = y + sum(w_k * (v_k - y_k)) / sum(w_k)
 *
 * As in ImageMagick, a weight is capped at 1 where the weighted distance is
 * below 1, so a destination pixel on (or within one pixel of) a control point
 * isn't a singularity, and a single control point is a plain translation.
 *
 * The cost is O(control points) per pixel. ImageMagick can't compute
 * derivatives for this method and never scales its resample filter, so the
 * partial derivatives are the identity: EWA resampling does no area filtering
 * for this distortion (it filters as for an unscaled image). Every destination
 * pixel is valid, and there is no best-fit viewport (ImageMagick has none).
 *
 * @see https://imagemagick.org/Usage/distorts/#shepards Shepards distortion at ImageMagick docs
 * @see https://github.com/ImageMagick/ImageMagick/blob/7.1.2-38/MagickCore/distort.c DistortImage(), ShepardsDistortion at ImageMagick source
 */
export class Shepards implements EwaReversePixelMapper {
  /**
   * @inheritDoc
   */
  readonly isConstantPartialDerivatives = true;

  /**
   * Control points `[u0, v0, x0, y0, ..., uN, vN, xN, yN]` (a copy).
   */
  readonly controlPoints: readonly number[];

  /**
   * Weighting power (ImageMagick `-define shepards:power`).
   */
  readonly power: number;

  /**
   * Power applied to the squared distance (IM coefficient 0): `power / 2`.
   */
  private readonly c0: number;

  /**
   * Number of control points.
   */
  private readonly count: number;

  /**
   * Per control point `[x, y, u - x, v - y]`, flat.
   */
  private readonly table: Float64Array;

  /**
   * Shepards constructor.
   *
   * @param controlPoints Mappings of control points [u0, v0, x0, y0, ... , un, vn, xn, yn] where
   * (u*, v*) are source (x, y) point and (x*, y*) are destination (x, y) point. At least 1 control point.
   * @param power Weighting power, ImageMagick `-define shepards:power`. Default 2 (inverse squared distance).
   * @throws InvalidArgumentsLength when no control points are given, or the number of arguments is not a multiple of 4.
   * @throws InvalidArgument when power / 2 is less than MagickEpsilon (power zero, negative or not a number).
   */
  constructor(
    controlPoints: readonly number[],
    power = SHEPARDS_DEFAULT_POWER
  ) {
    if (controlPoints.length % 4 !== 0 || controlPoints.length < 4) {
      throw new InvalidArgumentsLength(
        "Shepards : 'requires CP's (4 numbers each)'"
      );
    }
    const c0 = power / 2;
    // `!(>=)` also rejects NaN, which IM's StringToDouble() parses as 0.
    if (!(c0 >= MAGICK_EPSILON)) {
      throw new InvalidArgument(
        "Shepards : Invalid power (-define shepards:power)"
      );
    }
    this.controlPoints = controlPoints.slice();
    this.power = power;
    this.c0 = c0;
    this.count = controlPoints.length / 4;
    this.table = new Float64Array(controlPoints.length);
    for (let k = 0; k < controlPoints.length; k += 4) {
      const x = controlPoints[k + 2];
      const y = controlPoints[k + 3];
      this.table[k] = x;
      this.table[k + 1] = y;
      this.table[k + 2] = controlPoints[k] - x;
      this.table[k + 3] = controlPoints[k + 1] - y;
    }
  }

  /**
   * @inheritDoc
   */
  reverseMap(x: number, y: number): Point {
    const table = this.table;
    const end = this.count * 4;
    const c0 = this.c0;
    let denominator = 0;
    let sx = 0;
    let sy = 0;
    if (c0 === 1) {
      // Default power 2: pow(weight, 1) is weight, skip the call.
      for (let k = 0; k < end; k += 4) {
        const dx = x - table[k];
        const dy = y - table[k + 1];
        let weight = dx * dx + dy * dy;
        weight = weight < 1 ? 1 : 1 / weight;
        sx += table[k + 2] * weight;
        sy += table[k + 3] * weight;
        denominator += weight;
      }
    } else {
      for (let k = 0; k < end; k += 4) {
        const dx = x - table[k];
        const dy = y - table[k + 1];
        let weight = Math.pow(dx * dx + dy * dy, c0); // shepards power factor
        weight = weight < 1 ? 1 : 1 / weight;
        sx += table[k + 2] * weight;
        sy += table[k + 3] * weight;
        denominator += weight;
      }
    }
    // make it a relative displacement
    return [sx / denominator + x, sy / denominator + y];
  }

  /**
   * @inheritDoc
   */
  getValidity(): 1 {
    return 1;
  }

  /**
   * Returns the identity, as IM can't determine derivatives for Shepard's
   * method and never scales its resample filter for it.
   *
   * @inheritDoc
   */
  getPartialDerivatives(): PartialDerivatives {
    return [1, 0, 0, 1];
  }
}
