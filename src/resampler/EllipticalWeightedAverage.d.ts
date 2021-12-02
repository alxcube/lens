import type FilterInterface from "../filter/FilterInterface";
import type ReversePixelMapperInterface from "../distortion/ReversePixelMapperInterface";
import type { Color } from "../types/Color";
import type ImageAdapterInterface from "../image/ImageAdapterInterface";
import type ResamplerInterface from "./ResamplerInterface";
/**
 * Elliptical Weighted Average.
 * Resamples pixel color using Elliptical Weighted Average technique.
 *
 * @implements {ResamplerInterface}
 * @see {@link https://www.imagemagick.org/Usage/distorts/#distort_ewa EWA details} at ImageMagick docs.
 * @see {@link https://www2.eecs.berkeley.edu/Pubs/TechRpts/1989/CSD-89-516.pdf Fundamentals of Texture Mapping and Image Warping by Paul S. Heckbert}
 * page 41, section 3.4, 3.5
 * @see {@link https://imagemagick.org/api/MagickCore/resample_8c_source.html#l01038 ScaleResampleFilter()} at
 * ImageMagick source.
 * @see {@link https://imagemagick.org/api/MagickCore/resample_8c_source.html#l00315 ResamplePixelColor()} at
 * ImageMagick source.
 */
export default class EllipticalWeightedAverage implements ResamplerInterface {
    /**
     * Distortion mapper.
     * @private
     * @type {ReversePixelMapperInterface}
     */
    private pixelMapper;
    /**
     * Reconstruction filter.
     * @private
     * @readonly
     * @type {FilterInterface}
     */
    private readonly resizeFilter;
    /**
     * The practical working support of the filter
     * @private
     * @readonly
     * @type {number}
     */
    private readonly support;
    /**
     * Matte color for invalid mappings.
     * @private
     * @readonly
     * @type {Color}
     */
    private readonly matteColor;
    /**
     * Lookup table of weights for filtered average in elliptical area.
     * @readonly
     * @type {number[]}
     */
    readonly weightLookupTable: number[];
    /**
     * Image being resampled.
     * @private
     * @readonly
     * @type {ImageAdapterInterface}
     */
    private readonly image;
    /**
     * Cached for direct access image virtual viewport.
     * @private
     * @readonly
     * @type {Viewport}
     */
    private readonly imageViewport;
    /**
     * Cached image area.
     * @private
     * @readonly
     * @type {number}
     */
    private readonly imageArea;
    /**
     * Cached for direct access image virtual pixel method.
     * @protected
     * @type {VirtualPixelMethod}
     */
    private readonly imageVirtualPixelMethod;
    /**
     * Cached image average color.
     * @private
     * @type {Color}
     */
    private imageAverageColor;
    /**
     * @private
     * @type {number}
     */
    private A;
    /**
     * @private
     * @type {number}
     */
    private B;
    /**
     * @private
     * @type {number}
     */
    private C;
    /**
     * @private
     * @type {number}
     */
    private F;
    /**
     * @private
     * @type {number}
     */
    private uLimit;
    /**
     * @private
     * @type {number}
     */
    private vLimit;
    /**
     * @private
     * @type {number}
     */
    private uWidth;
    /**
     * @private
     * @type {number}
     */
    private slope;
    /**
     * Used for distortions with constant partial derivatives to flag that ellipse already has been set up.
     * @private
     * @type {boolean}
     */
    private ellipseIsSetUp;
    /**
     * Flags that ellipse is too large and it is impractical to resample color -- better use some of possible
     * optimizations.
     * @private
     * @type {boolean}
     */
    private limitReached;
    /**
     * Output image scaling factor.
     * @private
     * @readonly
     * @type {number}
     */
    private scaling;
    /**
     * @type {number}
     * @private
     */
    private quantumRange;
    /**
     * @constructor
     * @param {ImageAdapterInterface} image
     * @param {ReversePixelMapperInterface} pixelMapper
     * @param {FilterInterface} filter
     * @param {Color} [matteColor=[0, 0, 0, 0]]
     */
    constructor(image: ImageAdapterInterface, pixelMapper: ReversePixelMapperInterface, filter: FilterInterface, matteColor?: Color);
    /**
     * @inheritDoc
     */
    getScaling(): number;
    /**
     * @inheritDoc
     */
    setScaling(scaling: number): this;
    /**
     * @inheritDoc
     */
    getResampledColor(x: number, y: number): Color;
    /**
     * Calculates ellipse once for distortions with constant partial derivatives.
     *
     * @private
     * @param derivatives
     * @returns {this}
     */
    private setupEllipseOnce;
    /**
     * Calculates ellipse for EWA resampling using partial derivatives.
     *
     * @private
     * @param derivatives
     * @returns {this}
     */
    private setupEllipse;
    /**
     * Calculates ellipse equation for given distortion partial derivatives.
     *
     * @private
     * @param derivatives
     * @returns {this}
     */
    private initEllipse;
    /**
     * Scales ellipse to match filter support.
     *
     * @private
     * @returns {this}
     */
    private scaleEllipse;
    /**
     * Returns weighted average color at given point using scaled EWA ellipse.
     *
     * @private
     * @param {number} u0
     * @param {number} v0
     * @returns {Color}
     */
    private getWeightedAverage;
    /**
     * Checks if no resampling is needed (if single pixel color should be returned).
     *
     * @private
     * @param {number} u
     * @param {number} v
     * @returns {boolean}
     */
    private doesntNeedResampling;
    /**
     * Lazily returns cached image average color.
     *
     * @private
     * @returns {Color}
     */
    private getImageAverageColor;
    /**
     * Checks if ellipse is completely out of image bounds.
     *
     * @private
     * @param {number} u
     * @param {number} v
     * @returns {boolean}
     */
    private outOfImageBounds;
}
