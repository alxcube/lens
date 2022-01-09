/**
 * Resample filter interface.
 *
 * @see {@link https://www.imagemagick.org/Usage/filter/#filter Resampling Filters} at ImageMagick docs
 */
export default interface FilterInterface {
    /**
     * Filter region of support - the filter support limit.
     */
    support: number;

    /**
     * Dimension scaling to fit window support (usually 1.0).
     */
    scale: number;

    /**
     * X-scale (blur-sharpen).
     */
    blur: number;

    /**
     * Window support, usually equal to support (expert only).
     */
    windowSupport: number;

    /**
     * @param x
     */
    getWeight(x: number): number;

    /**
     * @param x
     */
    filter(x: number): number;

    /**
     * @param x
     */
    window(x: number): number;
}