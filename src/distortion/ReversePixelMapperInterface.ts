/**
 * Interface that makes possible to distort images independent of image processing tool.
 *
 * @interface ReversePixelMapperInterface
 *
 * @tutorial 02.01.image-interface
 * @tutorial 02.02.reverse-pixel-mapping
 * @tutorial 03.00.distortions
 */
import type Viewport from "../image/Viewport";

export default interface ReversePixelMapperInterface {


    /**
     * Shows if distortion has partial derivatives. Only distortions with partial
     * derivatives can be performed using Elliptical Weighted Average resampler.
     *
     * @type {boolean}
     */
    hasPartialDerivatives: boolean;

    /**
     * Shows if distortion has constant partial derivatives, so there is
     * no need to recalculate EWA ellipse for each point.
     *
     * @type {boolean}
     */
    hasConstantPartialDerivatives: boolean;

    /**
     * Shows if distortion forces best fit for its performing.
     * This property is optional.
     *
     * @type {boolean}
     */
    forceBestFit?: boolean;

    /**
     * Maps destination coordinates into source coordinates
     *
     * @param {number} x
     * @param {number} y
     * @returns {[number, number]} Source coordinates pair
     */
    reverseMap(x: number, y: number): [number, number];

    /**
     * Maps source coords into destination coords.
     *
     * @param {number} u
     * @param {number} v
     * @returns {[number, number]}
     */
    forwardMap?(u: number, v: number): [number, number];

    /**
     * Returns number that represents how mathematically valid is mapping. If validity is < 0 -- the mapping is invalid
     *
     * @param {number} x
     * @param {number} y
     * @param {number} [scaling]
     * @returns {number}
     */
    getValidity(x: number, y: number, scaling?: number): number;

    /**
     * Returns partial derivatives for given (x, y) for scaling ellipse in EWA.
     *
     * @param {number} x
     * @param {number} y
     * @returns {[number, number, number, number]} Four partial derivatives: dux, duy, dvx, dvy
     */
    getPartialDerivatives(x: number, y: number): [number, number, number, number];

    /**
     * Returns calculated best fit viewport for given undistorted image viewport.
     *
     * @function
     * @name ReversePixelMapperInterface#getBestFitViewport
     * @param {Viewport} viewport
     * @returns {Viewport}
     */
    getBestFitViewport?(viewport: Viewport): Viewport;
}