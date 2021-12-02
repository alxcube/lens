import type ImageAdapterInterface from "../image/ImageAdapterInterface";
import type { Color } from "../types/Color";
import type ReversePixelMapperInterface from "../distortion/ReversePixelMapperInterface";
import type ResamplerInterface from "./ResamplerInterface";
/**
 * <p>{@link ResamplerInterface} implementaion without resampling itself.</p>
 * <p>It uses pixel color interpolation and works much faster than {@link EllipticalWeightedAverage} but produces aliasing
 * effects.</p>
 * <p>It is good for quick creation of distortion previews and also used for {@link ReversePixelMapperInterface} implementations
 * that doesn't have partial derivatives.</p>
 * <p>It works most quickly when {@link ImageAdapterInterface}#interpolationMethod property is set to
 * {@link InterpolationMethod.INTEGER}</p>
 *
 * @implements {ResamplerInterface}
 * @tutorial 02.03.pixel-color-lookup
 */
export default class Point implements ResamplerInterface {
    private readonly image;
    private readonly pixelMapper;
    private readonly matteColor;
    private scaling;
    /**
     * @constructor
     * @param {ImageAdapterInterface} image
     * @param {ReversePixelMapperInterface} pixelMapper
     * @param {Color} [matteColor=[0, 0, 0, 0]]
     */
    constructor(image: ImageAdapterInterface, pixelMapper: ReversePixelMapperInterface, matteColor?: Color);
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
}
