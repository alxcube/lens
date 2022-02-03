import {EPSILON} from "../constants";
import type ResampleFilter from "./ResampleFilter";
import {FilterFunction} from "../types/FilterFunction";

/**
 * Resample filter.
 *
 * @see {@link https://www.imagemagick.org/Usage/filter/#filter Resampling Filters} at ImageMagick docs
 * @see {@link https://www2.eecs.berkeley.edu/Pubs/TechRpts/1989/CSD-89-516.pdf Fundamentals of Texture Mapping and Image Warping by Paul S. Heckbert}
 * page 41, section 3.4, 3.5
 * @see {@link https://imagemagick.org/api/MagickCore/resize_8c_source.html#l00757 AquireResizeFilter at ImageMagick source}
 */
export default class DefaultResampleFilter implements ResampleFilter {
    public readonly support: number;
    public readonly scale: number;
    public readonly blur: number;
    public readonly windowSupport: number;
    private readonly filterFunction: FilterFunction;
    private readonly windowingFunction: FilterFunction;

    /**
     * @param filterFunction Filtering function.
     * @param windowingFunction Windowing function.
     * @param support Filter region of support - the filter support limit.
     * @param scale Dimension scaling to fit window support (usually 1.0).
     * @param [blur=1] X-scale (blur-sharpen).
     * @param [windowSupport=null] Window support, usually equal to support (expert only).
     */
    constructor(
        filterFunction: FilterFunction,
        windowingFunction: FilterFunction,
        support: number,
        scale: number,
        blur: number = 1,
        windowSupport: number|null = null
    ) {
        this.filterFunction    = filterFunction;
        this.windowingFunction = windowingFunction;
        this.support           = support;
        this.scale             = scale;
        this.blur              = blur;
        this.windowSupport     = windowSupport !== null ? windowSupport : support;
    }

    /**
     * @inheritDoc
     */
    public getWeight(x: number): number {
        const xBlur = x / this.blur;
        const scale = xBlur < EPSILON ? 1 : this.window(this.scale * xBlur);
        return scale * this.filter(xBlur);
    }

    /**
     * @inheritDoc
     */
    public filter(x: number): number {
        return this.filterFunction(x, this.support, this.windowSupport);
    }

    /**
     * @inheritDoc
     */
    public window(x: number): number {
        return this.windowingFunction(x, this.support, this.windowSupport);
    }
}