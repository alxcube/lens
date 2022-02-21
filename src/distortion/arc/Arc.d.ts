import { Viewport } from '../../image/Viewport';
import { ReversePixelMapperWithBestFit } from "../ReversePixelMapperWithBestFit";
import { ReversePixelMapperWithEwaSupport } from "../ReversePixelMapperWithEwaSupport";
/**
 * Arc distortion.
 * _Note the coefficients use a center angle, so asymptotic join is
 * furthest from both sides of the source image. This also means that
 * for arc angles greater than 360 the sides of the image will be
 * trimmed equally._
 *
 * @see {@link https://www.imagemagick.org/Usage/distorts/#arc Arc distortion details} at ImageMagick docs.
 * @see {@link https://imagemagick.org/api/MagickCore/distort_8c_source.html#l02561 Arc distortion} at ImageMagick
 * source.
 * @category Reverse Pixel Mapper
 */
export declare class Arc implements ReversePixelMapperWithEwaSupport, ReversePixelMapperWithBestFit {
    /**
     * @inheritDoc
     */
    readonly hasConstantPartialDerivatives: false;
    /**
     * @inheritDoc
     */
    readonly forceBestFit: true;
    /**
     * Angle for center of source image.
     */
    readonly c0: number;
    /**
     * Angle scale for mapping to source image.
     */
    readonly c1: number;
    /**
     * Radius for top of source image.
     */
    readonly c2: number;
    /**
     * Radius scale for mapping source image.
     */
    readonly c3: number;
    /**
     * Center line of arc within source image.
     */
    readonly c4: number;
    /**
     * Angle to width ratio.
     */
    private readonly angleToWidth;
    /**
     * Radius to height ratio.
     */
    private readonly radiusToHeight;
    /**
     * Source image viewport.
     */
    private viewport;
    /**
     * @param viewport Source image viewport.
     * @param c0 Angle for center of source image.
     * @param c1 Angle scale for mapping to source image.
     * @param c2 Radius for top of source image.
     * @param c3 Radius scale for mapping source image.
     * @param c4 Center line of arc within source image.
     */
    constructor(viewport: Viewport, c0: number, c1: number, c2: number, c3: number, c4: number);
    /**
     * @inheritDoc
     */
    reverseMap(x: number, y: number): [number, number];
    /**
     * @inheritDoc
     */
    getValidity(x: number, y: number): 1;
    /**
     * @inheritDoc
     */
    getPartialDerivatives(x: number, y: number): [number, number, number, number];
    /**
     * @inheritDoc
     */
    getBestFitViewport(viewport: Viewport): Viewport;
    /**
     * @param x
     * @param y
     */
    private getUV;
}
