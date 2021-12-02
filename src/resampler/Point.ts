import {blendColors} from "../util";
import type ImageAdapterInterface from "../image/ImageAdapterInterface";
import type {Color} from "../types/Color";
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
    private readonly image: ImageAdapterInterface;
    private readonly pixelMapper: ReversePixelMapperInterface;
    private readonly matteColor: Color;
    private scaling: number;

    /**
     * @constructor
     * @param {ImageAdapterInterface} image
     * @param {ReversePixelMapperInterface} pixelMapper
     * @param {Color} [matteColor=[0, 0, 0, 0]]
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
        x = x * this.scaling;
        y = y * this.scaling;

        const validity = this.pixelMapper.getValidity(x, y, this.scaling);

        if (validity > 0) {
            let [u, v] = this.pixelMapper.reverseMap(x, y);
            let color = this.image.getInterpolatedPixelColor(u, v);

            if (validity < 1) {
                return blendColors(color, validity, this.matteColor);
            }

            return color;
        }

        return this.matteColor;
    }
}