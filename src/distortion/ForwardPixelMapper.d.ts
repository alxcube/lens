/**
 * Interface for forward pixel coords mapping.
 */
export interface ForwardPixelMapper {
    /**
     * Maps source coordinates into destination coordinates.
     *
     * @param u X-coordinate of source image point.
     * @param v Y-coordinate of source image point.
     * @returns Forward mapped destination image coords.
     */
    forwardMap?(u: number, v: number): [number, number];
}
