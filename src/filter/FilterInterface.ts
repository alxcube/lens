

/**
 * @interface FilterInterface
 * @see {@link https://www.imagemagick.org/Usage/filter/#filter Resampling Filters} at ImageMagick docs
 * @tutorial 02.04.resampling-and-filters
 */
export default interface FilterInterface {
    /**
     * Filter region of support - the filter support limit.
     *
     * @type {number}
     */
    support: number;

    /**
     * Dimension scaling to fit window support (usually 1.0).
     *
     * @type {number}
     */
    scale: number;

    /**
     * X-scale (blur-sharpen).
     *
     * @type {number}
     */
    blur: number;

    /**
     * Window support, usually equal to support (expert only).
     *
     * @type {number}
     */
    windowSupport: number;

    /**
     * @param {number} x
     * @returns {number}
     */
    getWeight(x: number): number;

    /**
     * @param {number} x
     * @returns {number}
     */
    filter(x: number): number;

    /**
     * @function
     * @name FilterInterface#window
     * @param {number} x
     * @returns {number}
     */
    window(x: number): number;
}