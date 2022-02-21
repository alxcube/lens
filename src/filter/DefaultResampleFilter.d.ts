import { ResampleFilter } from "./ResampleFilter";
import { WeightingFunction } from "../weightingFunction";
/**
 * Resample filter.
 *
 * @see {@link https://www.imagemagick.org/Usage/filter/#filter Resampling Filters} at ImageMagick docs
 * @see {@link https://www2.eecs.berkeley.edu/Pubs/TechRpts/1989/CSD-89-516.pdf Fundamentals of Texture Mapping and Image Warping by Paul S. Heckbert}
 * page 41, section 3.4, 3.5
 * @see {@link https://imagemagick.org/api/MagickCore/resize_8c_source.html#l00757 AquireResizeFilter at ImageMagick source}
 *
 * @category Resample Filter
 */
export declare class DefaultResampleFilter implements ResampleFilter {
    /**
     * Filter region of support - the filter support limit.
     */
    private readonly support;
    /**
     * X-scale (blur-sharpen).
     */
    private readonly blur;
    /**
     * Dimension scaling to fit window support (usually 1.0).
     */
    private readonly scale;
    /**
     * Window support, usually equal to support (expert only).
     */
    private readonly windowSupport;
    private readonly filterFunction;
    private readonly windowingFunction;
    /**
     * @param filterFunction Filtering function.
     * @param windowingFunction Windowing function.
     * @param support Filter region of support - the filter support limit.
     * @param scale Dimension scaling to fit window support (usually 1.0).
     * @param [blur=1] X-scale (blur-sharpen).
     * @param [windowSupport=null] Window support, usually equal to support (expert only).
     */
    constructor(filterFunction: WeightingFunction, windowingFunction: WeightingFunction, support: number, scale: number, blur?: number, windowSupport?: number | null);
    /**
     * @inheritDoc
     */
    getWorkingSupport(): number;
    /**
     * @inheritDoc
     */
    getWeight(x: number): number;
    /**
     * @param x
     */
    private filter;
    /**
     *
     * @param x
     */
    private window;
}
