import { ImageAdapter } from "../image/ImageAdapter";
import { Color } from "../types/Color";
import { ReversePixelMapper } from "../distortion/ReversePixelMapper";
import { ColorResampler } from "./ColorResampler";
/**
 * Simple implementation without resampling, using interpolation only.
 * It uses pixel color interpolation and works much faster than {@link EllipticalWeightedAverage} but produces aliasing
 * effects.
 * It is good for quick creation of distortion previews and also used for {@link ReversePixelMapper} implementations
 * that doesn't have partial derivatives.
 * It works most quickly when {@link ImageAdapter.interpolationMethod} is set to
 * {@link InterpolationMethod.INTEGER}
 *
 * @category Color Resampler
 */
export declare class Point<ConcreteAdapter extends ImageAdapter<ConcreteAdapter> = ImageAdapter<any>> implements ColorResampler {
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
    constructor(image: ImageAdapter<ConcreteAdapter>, pixelMapper: ReversePixelMapper, matteColor?: Color);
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
