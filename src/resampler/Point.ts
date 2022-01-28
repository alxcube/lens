import {blendColors} from "../util";
import type ImageAdapterInterface from "../image/ImageAdapterInterface";
import type {Color} from "../types/Color";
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
    private readonly image: ImageAdapterInterface;

    /**
     * Distortion mapper.
     */
    private readonly pixelMapper: ReversePixelMapperInterface;

    /**
     * Matte color for invalid mappings.
     */
    private readonly matteColor: Color;

    /**
     * Output image scaling factor.
     */
    private scaling: number;

    /**
     * @param image Image being resampled.
     * @param pixelMapper Distortion pixel mapper.
     * @param [matteColor=[0, 0, 0, 0]] Matte color.
     */
    constructor(
        image: ImageAdapterInterface,
        pixelMapper: ReversePixelMapperInterface,
        matteColor: Color = [0, 0, 0, 0]
    ) {
        this.image = image;
        this.pixelMapper = pixelMapper;
        this.matteColor = matteColor;
        this.scaling = 1;
    }

    /**
     * @inheritDoc
     */
    public getScaling(): number {
        return this.scaling;
    }

    /**
     * @inheritDoc
     */
    public setScaling(scaling: number): this {
        this.scaling = scaling;
        return this;
    }

    /**
     * @inheritDoc
     */
    public getResampledColor(x: number, y: number): Color {
        x = (x + 0.5) * this.scaling;
        y = (y + 0.5) * this.scaling;

        const validity = this.pixelMapper.getValidity(x, y, this.scaling);

        if (validity > 0) {
            let [u, v] = this.pixelMapper.reverseMap(x, y);
            let color = this.image.getInterpolatedPixelColor(u - 0.5, v - 0.5);

            if (validity < 1) {
                return blendColors(color, this.matteColor, validity);
            }

            return color;
        }

        return this.matteColor;
    }
}