/**
 * Color interpolation methods.
 *
 * @readonly
 * @enum {number}
 * @memberof lens
 */
enum InterpolationMethod {
    /**
     * Average 4 nearest neighbours.
     */
    AVERAGE = 1,

    /**
     * Average 9 nearest neighbours.
     */
    AVERAGE_9 = 2,

    /**
     * Average 16 nearest neighbours.
     */
    AVERAGE_16 = 3,

    /**
     * Just return background color.
     */
    BACKGROUND = 4,

    /**
     * Integer (floor) interpolation.
     */
    INTEGER = 8 // TODO: implement and add other methods
}

export default InterpolationMethod;