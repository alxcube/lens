import type { Color } from "../types";

/**
 * Color resampler interface.
 *
 * @category Color Resampler
 * @public
 */
export interface ColorResampler {
  /**
   * Returns resampled color for given destination image coordinates.
   *
   * @param x Destination image X pixel coordinate.
   * @param y Destination image Y pixel coordinate.
   * @returns Resampled pixel color.
   */
  getResampledColor(x: number, y: number): Color;

  /**
   * Sets scaling factor for supersampling.
   *
   * @param scaling Scaling factor.
   */
  setScaling(scaling: number): any;

  /**
   * Returns scaling factor for supersampling.
   */
  getScaling(): number;
}

export function isColorResampler(
  candidate: unknown
): candidate is ColorResampler {
  type C = Partial<ColorResampler>;
  return (
    typeof candidate === "object" &&
    candidate !== null &&
    typeof (candidate as C).getResampledColor === "function" &&
    typeof (candidate as C).setScaling === "function" &&
    typeof (candidate as C).getScaling === "function"
  );
}
