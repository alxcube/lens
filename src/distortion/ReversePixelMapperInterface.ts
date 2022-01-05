import type Viewport from "../image/Viewport";

/**
 * Interface for reverse pixel coords mapping.
 */
export default interface ReversePixelMapperInterface {
    /**
     * Shows if distortion has constant partial derivatives, so there is
     * no need to recalculate EWA ellipse for each point.
     */
    readonly hasConstantPartialDerivatives: boolean;

    /**
     * Shows if distortion forces best fit for its performing.
     * This property is optional.
     */
    readonly forceBestFit?: boolean;

    /**
     * Maps destination coordinates into source coordinates.
     *
     * @param x X-coordinate of destination image point.
     * @param y Y-coordinate of destination image point.
     * @returns Reverse mapped source image coords.
     */
    reverseMap(x: number, y: number): [number, number];

    /**
     * Maps source coordinates into destination coordinates.
     *
     * @param u X-coordinate of source image point.
     * @param v Y-coordinate of source image point.
     * @returns Forward mapped destination image coords.
     */
    forwardMap?(u: number, v: number): [number, number];

    /**
     * Returns number that represents how mathematically valid is mapping. If validity is < 0 -- the mapping is invalid.
     * When mapping is invalid, matte color will be used. When validity is between 0 and 1, blended color of matte color
     * and resampled color will be used.
     *
     * @param x X-coordinate of destination image point.
     * @param y Y-coordinate of destination image point.
     * @param [scaling] Optional output image scaling may be used by some distortions.
     * @returns Mathematical validity of mapping.
     */
    getValidity(x: number, y: number, scaling?: number): number;

    /**
     * Returns partial derivatives for given (x, y) for scaling ellipse in EWA.
     *
     * @param x X-coordinate of destination image point.
     * @param y Y-coordinate of destination image point.
     * @returns Partial derivatives: [dux, duy, dvx, dvy].
     */
    getPartialDerivatives?(x: number, y: number): [number, number, number, number];

    /**
     * Returns calculated best-fit viewport for given source image viewport.
     *
     * @param viewport Source image viewport.
     * @returns Best-fit viewport for distortion result.
     */
    getBestFitViewport?(viewport: Viewport): Viewport;
}