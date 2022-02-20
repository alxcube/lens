import {Color} from "../types/Color";

/**
 * Color resampler interface.
 *
 * @category Color Resampler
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