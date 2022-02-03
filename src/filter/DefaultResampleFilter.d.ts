import type ResampleFilter from "./ResampleFilter";
import { FilterFunction } from "../types/FilterFunction";
/**
 * Resample filter.
 *
 * @see {@link https://www.imagemagick.org/Usage/filter/#filter Resampling Filters} at ImageMagick docs
 * @see {@link https://www2.eecs.berkeley.edu/Pubs/TechRpts/1989/CSD-89-516.pdf Fundamentals of Texture Mapping and Image Warping by Paul S. Heckbert}
 * page 41, section 3.4, 3.5
 * @see {@link https://imagemagick.org/api/MagickCore/resize_8c_source.html#l00757 AquireResizeFilter at ImageMagick source}
 */
export default class DefaultResampleFilter implements ResampleFilter {
    readonly support: number;
    readonly scale: number;
    readonly blur: number;
    readonly windowSupport: number;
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
    constructor(filterFunction: FilterFunction, windowingFunction: FilterFunction, support: number, scale: number, blur?: number, windowSupport?: number | null);
    /**
     * @inheritDoc
     */
    getWeight(x: number): number;
    /**
     * @inheritDoc
     */
    filter(x: number): number;
    /**
     * @inheritDoc
     */
    window(x: number): number;
}
