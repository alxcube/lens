import type ImageAdapterInterface from "../image/ImageAdapterInterface";
import type { Color } from "../types/Color";
import type ReversePixelMapperInterface from "../distortion/ReversePixelMapperInterface";
import type ResamplerInterface from "./ResamplerInterface";
/**
 * Simple implementation without resampling, using interpolation only.
 * It uses pixel color interpolation and works much faster than {@link EllipticalWeightedAverage} but produces aliasing
 * effects.
 * It is good for quick creation of distortion previews and also used for {@link ReversePixelMapperInterface} implementations
 * that doesn't have partial derivatives.
 * It works most quickly when {@link ImageAdapterInterface.interpolationMethod} is set to
 * {@link InterpolationMethod.INTEGER}
 */
export default class Point implements ResamplerInterface {
    /**
     * Image being resampled.
     */
    private readonly image;
    /**
     * Distortion mapper.
     */
    private readonly pixelMapper;
    /**
     * Matte color for invalid mappings.
     */
    private readonly matteColor;
    /**
     * Output image scaling factor.
     */
    private scaling;
    /**
     * @param image Image being resampled.
     * @param pixelMapper Distortion pixel mapper.
     * @param [matteColor=[0, 0, 0, 0]] Matte color.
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
