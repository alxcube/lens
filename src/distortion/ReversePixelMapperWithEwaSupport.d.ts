import { ReversePixelMapper } from "./ReversePixelMapper";
/**
 * Interface for reverse pixel coords mapping with partial derivatives support which is required for Elliptical
 * Weighted Average resampling.
 *
 * @category Reverse Pixel Mapper
 */
export interface ReversePixelMapperWithEwaSupport extends ReversePixelMapper {
    /**
     * Shows if distortion has constant partial derivatives, so there is
     * no need to recalculate EWA ellipse for each point.
     */
    readonly hasConstantPartialDerivatives: boolean;
    /**
     * Returns partial derivatives for given (x, y) for scaling ellipse in EWA.
     *
     * @param x X-coordinate of destination image point.
     * @param y Y-coordinate of destination image point.
     * @returns Partial derivatives: [dux, duy, dvx, dvy].
     */
    getPartialDerivatives(x: number, y: number): [number, number, number, number];
}
