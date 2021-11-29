import type Viewport from "./Viewport";
import type VirtualPixelMethod from './VirtualPixelMethod';
import type InterpolationMethod from "./InterpolationMethod";
import {Color} from "../types/Color";

/**
 * @interface ImageAdapterInterface
 *
 */
export default interface ImageAdapterInterface {
    /**
     * Image width.
     *
     * @readonly
     * @type {number}
     */
    readonly width: number;

    /**
     * Image height.
     *
     * @readonly
     * @type {number}
     */
    readonly height: number;

    /**
     * Returns image's virtual viewport.
     *
     * @returns {Viewport}
     */
    getViewport(): Viewport;

    /**
     * Sets image's virtual viewport.
     *
     * @param {Viewport} viewport
     * @returns {this}
     */
    setViewport(viewport: Viewport): this;

    /**
     * Returns image's background color.
     *
     * @returns {Color}
     */
    getBackgroundColor(): Color;

    /**
     * Sets image's background color. Background color may be used for virtual pixels.
     *
     * @param {Color} color
     * @returns {this}
     */
    setBackgroundColor(color: Color): this;

    /**
     * Returns image's virtual pixel method.
     *
     * @returns {VirtualPixelMethod}
     */
    getVirtualPixelMethod(): VirtualPixelMethod;

    /**
     * Sets image's virtual pixel method
     *
     * @param {VirtualPixelMethod} method
     * @returns {this}
     */
    setVirtualPixelMethod(method: VirtualPixelMethod): this;

    /**
     * Returns image's default interpolation method.
     *
     * @returns {InterpolationMethod}
     */
    getInterpolationMethod(): InterpolationMethod;

    /**
     * Sets image's default interpolation method.
     *
     * @param {InterpolationMethod} method
     * @returns {this}
     */
    setInterpolationMethod(method: InterpolationMethod): this;

    /**
     * Returns image's quantum range.
     *
     * @returns {number}
     */
    getQuantumRange(): number;

    /**
     * Returns color at given image coordinates, considering virtual viewport and virtual pixel method
     *
     * @param {number} x
     * @param {number} y
     * @returns {Color}
     */
    getPixelColor(x: number, y: number): Color;

    /**
     * Sets pixel color at given image coordinates, considering virtual viewport
     *
     * @param {number} x
     * @param {number} y
     * @param {Color} color
     */
    setPixelColor(x: number, y: number, color: Color): any;

    /**
     * Returns average color of whole image
     *
     * @returns {Color}
     */
    getAverageColor(): Color;

    /**
     * Returns new blank image with given virtual viewport
     *
     * @param {Viewport} viewport
     * @returns {Promise<ImageAdapterInterface>}
     */
    getBlank(viewport: Viewport): Promise<ImageAdapterInterface>;

    /**
     * Returns interpolated pixel color at given coordinates, considering virtual viewport and virtual pixel method
     *
     * @param {number} x
     * @param {number} y
     * @param {InterpolationMethod} [interpolationMethod=this.interpolationMethod]
     * @returns {Color}
     */
    getInterpolatedPixelColor(x: number, y: number, interpolationMethod?: InterpolationMethod): Color;

    /**
     * Scale image and it's viewport (keeping aspect ratio). This is utilized in supersampling.
     *
     * @param {number} scale
     * @returns {Promise<ImageAdapterInterface>}
     */
    scale(scale: number): Promise<ImageAdapterInterface>;

    /**
     * Returns driver-specific image resource
     */
    getResource(): Promise<any>;
}