import type ImageAdapterInterface from "../image/ImageAdapterInterface";
import type DistortionInterface from "../distortion/DistortionInterface";
import {Color} from "../types/Color";

/**
 * @interface ResamplerInterface
 * @tutorial 02.03.pixel-color-lookup
 */
export default interface ResamplerInterface {
    /**
     * Returns resampled color for given destination image coordinates.
     *
     * @param {number} x
     * @param {number} y
     * @returns {Color} Resampled color
     */
    getResampledColor(x: number, y: number): Color;

    /**
     * Sets scaling factor for supersampling.
     *
     * @param {number} scaling
     */
    setScaling(scaling: number): any;

    /**
     * Returns scaling factor for supersampling.
     */
    getScaling(): number;
}