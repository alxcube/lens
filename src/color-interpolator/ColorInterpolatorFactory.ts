import type { InterpolationMethod } from "../image-adapter";
import type { ColorInterpolator } from "./ColorInterpolator";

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
