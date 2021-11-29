import type FilterInterface from "./FilterInterface";
import { FilterFunction } from "../types/FilterFunction";
/**
 * Resample filter.
 *
 * @implements {FilterInterface}
 * @see {@link https://www.imagemagick.org/Usage/filter/#filter Resampling Filters} at ImageMagick docs
 * @see {@link https://www2.eecs.berkeley.edu/Pubs/TechRpts/1989/CSD-89-516.pdf Fundamentals of Texture Mapping and Image Warping by Paul S. Heckbert}
 * page 41, section 3.4, 3.5
 * @see {@link https://imagemagick.org/api/MagickCore/resize_8c_source.html#l00757 AquireResizeFilter at ImageMagick source}
 * @tutorial 02.03.pixel-color-lookup
 */
export default class Filter implements FilterInterface {
    readonly support: number;
    readonly scale: number;
    readonly blur: number;
    readonly windowSupport: number;
    private readonly filterFunction;
    private readonly windowingFunction;
    /**
     * @constructor
     * @param {FilterFunction} filterFunction Filtering function.
     * @param {FilterFunction} windowingFunction Windowing function.
     * @param {number} support Filter region of support - the filter support limit.
     * @param {number} scale Dimension scaling to fit window support (usually 1.0).
     * @param {number} [blur=1] X-scale (blur-sharpen).
     * @param {number|null} [windowSupport=null] Window support, usually equal to support (expert only).
     */
    constructor(filterFunction: FilterFunction, windowingFunction: FilterFunction, support: number, scale: number, blur?: number, windowSupport?: number);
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
