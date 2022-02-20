/**
 * Interface for reverse pixel coords mapper.
 *
 * @category Reverse Pixel Mapper
 */
export interface ReversePixelMapper {
    /**
     * Maps destination coordinates into source coordinates.
     *
     * @param x X-coordinate of destination image point.
     * @param y Y-coordinate of destination image point.
     * @returns Reverse mapped source image coords.
     */
    reverseMap(x: number, y: number): [number, number];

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
}