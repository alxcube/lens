import type Viewport from "./Viewport";
import type VirtualPixelMethod from './VirtualPixelMethod';
import type InterpolationMethod from "./InterpolationMethod";
import {Color} from "../types/Color";

/**
 * Image adapter interface.
 */
export default interface ImageAdapterInterface {
    /**
     * Image width.
     */
    readonly width: number;

    /**
     * Image height.
     */
    readonly height: number;

    /**
     * Returns image's virtual viewport.
     */
    getViewport(): Viewport;

    /**
     * Sets image's virtual viewport.
     *
     * @param viewport Virtual viewport object.
     */
    setViewport(viewport: Viewport): this;

    /**
     * Returns image's background color.
     */
    getBackgroundColor(): Color;

    /**
     * Sets image's background color. Background color may be used for virtual pixels.
     *
     * @param color Background color.
     */
    setBackgroundColor(color: Color): this;

    /**
     * Returns image's virtual pixel method.
     */
    getVirtualPixelMethod(): VirtualPixelMethod;

    /**
     * Sets image's virtual pixel method.
     *
     * @param method Virtual pixel method.
     */
    setVirtualPixelMethod(method: VirtualPixelMethod): this;

    /**
     * Returns image's default interpolation method.
     */
    getInterpolationMethod(): InterpolationMethod;

    /**
     * Sets image's default interpolation method.
     *
     * @param method Interpolation method.
     */
    setInterpolationMethod(method: InterpolationMethod): this;

    /**
     * Returns image's quantum range.
     */
    getQuantumRange(): number;

    /**
     * Returns color at given image coordinates, considering virtual viewport and virtual pixel method.
     *
     * @param x X pixel coordinate.
     * @param y Y pixel coordinate.
     */
    getPixelColor(x: number, y: number): Color;

    /**
     * Sets pixel color at given image coordinates.
     *
     * @param x X pixel coordinate.
     * @param y Y pixel coordinate.
     * @param color Pixel color.
     */
    setPixelColor(x: number, y: number, color: Color): any;

    /**
     * Returns average color of whole image.
     */
    getAverageColor(): Color;

    /**
     * Returns new blank image with given virtual viewport.
     *
     * @param viewport Virtual viewport with specified dimensions.
     */
    getBlank(viewport: Viewport): Promise<ImageAdapterInterface>;

    /**
     * Returns interpolated pixel color at given coordinates, considering virtual viewport and virtual pixel method.
     *
     * @param x X pixel coordinate.
     * @param y Y pixel coordinate.
     * @param [interpolationMethod] Optional interpolation method. Image's default interpolation method should be used
     * if omitted.
     */
    getInterpolatedPixelColor(x: number, y: number, interpolationMethod?: InterpolationMethod): Color;

    /**
     * Scale image and it's viewport (keeping aspect ratio). This is utilized in supersampling.
     *
     * @param scale Scale value.
     */
    scale(scale: number): Promise<ImageAdapterInterface>;

    /**
     * Returns driver-specific image resource.
     *
     * @returns Promise resolving resource.
     */
    getResource(): Promise<any>;
}