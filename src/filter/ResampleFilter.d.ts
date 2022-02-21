/**
 * Resample filter interface.
 *
 * @see {@link https://www.imagemagick.org/Usage/filter/#filter Resampling Filters} at ImageMagick docs
 *
 * @category Resample Filter
 */
export interface ResampleFilter {
    /**
     * Returns filter practical working support.
     */
    getWorkingSupport(): number;
    /**
     * @param x
     */
    getWeight(x: number): number;
}
