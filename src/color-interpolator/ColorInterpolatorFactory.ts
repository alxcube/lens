import type { ColorInterpolator } from "./ColorInterpolator";
import type { InterpolationMethod } from "./InterpolationMethod";

/**
 * ColorInterpolator factory interface.
 */
export interface ColorInterpolatorFactory {
  /**
   * Creates color interpolator.
   *
   * @param method
   */
  create(method: InterpolationMethod): ColorInterpolator;
}
