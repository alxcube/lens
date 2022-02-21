import { ResampleFilter } from "../filter/ResampleFilter";
import { ReversePixelMapperWithEwaSupport } from "../distortion/ReversePixelMapperWithEwaSupport";
import { Color } from "../types/Color";
import { ImageAdapter } from "../image/ImageAdapter";
import { ColorResampler } from "./ColorResampler";
/**
 * Elliptical Weighted Average.
 * Resamples pixel color using Elliptical Weighted Average technique.
 *
 * @see {@link https://www.imagemagick.org/Usage/distorts/#distort_ewa EWA details} at ImageMagick docs.
 * @see {@link https://www2.eecs.berkeley.edu/Pubs/TechRpts/1989/CSD-89-516.pdf Fundamentals of Texture Mapping and Image Warping by Paul S. Heckbert}
 * page 41, section 3.4, 3.5
 * @see {@link https://imagemagick.org/api/MagickCore/resample_8c_source.html#l01038 ScaleResampleFilter()} at
 * ImageMagick source.
 * @see {@link https://imagemagick.org/api/MagickCore/resample_8c_source.html#l00315 ResamplePixelColor()} at
 * ImageMagick source.
 *
 * @category Color Resampler
 */
export declare class EllipticalWeightedAverage<ConcreteAdapter extends ImageAdapter<ConcreteAdapter> = ImageAdapter<any>> implements ColorResampler {
    /**
     * Distortion mapper.
     */
    private pixelMapper;
    /**
     * Resample filter.
     */
    private readonly resizeFilter;
    /**
     * Squared practical working support of the filter.
     */
    private readonly supportSq;
    /**
     * Matte color for invalid mappings.
     */
    private readonly matteColor;
    /**
     * Lookup table of weights for filtered average in elliptical area.
     */
    readonly weightLookupTable: number[];
    /**
     * Image being resampled.
     */
    private readonly image;
    /**
     * Cached for direct access image virtual viewport.
     */
    private readonly imageViewport;
    /**
     * Cached image area.
     */
    private readonly imageArea;
    /**
     * Cached for direct access image virtual pixel method.
     */
    private readonly imageVirtualPixelMethod;
    /**
     * Cached image average color.
     */
    private imageAverageColor;
    /**
     * Ellipse equation A.
     */
    private A;
    /**
     * Ellipse equation B.
     */
    private B;
    /**
     * Ellipse equation C.
     */
    private C;
    /**
     * Ellipse equation F.
     */
    private F;
    /**
     * Ellipse bounding parallelogram limit by u-axis.
     */
    private uLimit;
    /**
     * Ellipse bounding parallelogram limit by v-axis.
     */
    private vLimit;
    /**
     * Ellipse bounding parallelogram width by u-axis.
     */
    private uWidth;
    /**
     * Ellipse bounding parallelogram slope.
     */
    private slope;
    /**
     * Used for distortions with constant partial derivatives to flag that ellipse already has been set up.
     */
    private ellipseIsSetUp;
    /**
     * Flags that ellipse is too large, and it is impractical to resample color -- better use some of possible
     * optimizations.
     */
    private limitReached;
    /**
     * Output image scaling factor.
     */
    private scaling;
    /**
     * Image quantum range.
     */
    private readonly quantumRange;
    /**
     * @param image Image being resampled.
     * @param pixelMapper Distortion pixel mapper.
     * @param filter Resample filter.
     * @param [matteColor=[0, 0, 0, 0]] Matte color.
     * @throws {@link InvalidArgument}
     */
    constructor(image: ImageAdapter<ConcreteAdapter>, pixelMapper: ReversePixelMapperWithEwaSupport, filter: ResampleFilter, matteColor?: Color);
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
     * @param derivatives
     * @param derivatives[0] dux.
     * @param derivatives[1] duy.
     * @param derivatives[2] dvx.
     * @param derivatives[3] dvy.
     */
    private setupEllipseOnce;
    /**
     * Calculates ellipse for EWA resampling using partial derivatives.
     *
     * @param derivatives
     * @param derivatives[0] dux.
     * @param derivatives[1] duy.
     * @param derivatives[2] dvx.
     * @param derivatives[3] dvy.
     */
    private setupEllipse;
    /**
     * Calculates ellipse equation for given distortion partial derivatives.
     *
     * @param derivatives
     * @param derivatives[0] dux.
     * @param derivatives[1] duy.
     * @param derivatives[2] dvx.
     * @param derivatives[3] dvy.
     */
    private initEllipse;
    /**
     * Scales ellipse to match filter support.
     */
    private scaleEllipse;
    /**
     * Returns weighted average color at given point using scaled EWA ellipse.
     *
     * @param u0 Source image x-coordinate.
     * @param v0 Source image y-coordinate.
     */
    private getWeightedAverage;
    /**
     * Checks if no resampling is needed (if single pixel color should be returned).
     *
     * @param u Source image x-coordinate.
     * @param v Source image y-coordinate.
     */
    private doesntNeedResampling;
    /**
     * Lazily returns cached image average color.
     */
    private getImageAverageColor;
    /**
     * Checks if ellipse is completely out of image bounds.
     *
     * @private
     * @param u Source image x-coordinate.
     * @param v Source image y-coordinate.
     */
    private outOfImageBounds;
}
