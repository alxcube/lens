import ImageAdapterInterface from "./ImageAdapterInterface";
import Viewport from "./Viewport";
import VirtualPixelMethod from "./VirtualPixelMethod";
import InterpolationMethod from "./InterpolationMethod";
import { Color } from "../types/Color";
/**
 * Abstract image class for ImageAdapterInterface implementation.
 *
 * @implements {ImageAdapterInterface}
 * @abstract
 */
export default abstract class AbstractImageAdapter implements ImageAdapterInterface {
    readonly width: number;
    readonly height: number;
    protected viewport: Viewport;
    protected backgroundColor: Color;
    protected virtualPixelMethod: VirtualPixelMethod;
    protected quantumRange: number;
    protected interpolationMethod: InterpolationMethod;
    /**
     * @constructor
     * @param {number} width
     * @param {number} height
     */
    protected constructor(width: number, height: number);
    /**
     * Returns pixel color at given image coords. Image coords MUST be: x ∈ [0; width - 1], y ∈ [0; height - 1].
     *
     * @abstract
     * @param {number} x
     * @param {number} y
     * @returns {Color}
     */
    abstract getImagePixelColor(x: number, y: number): Color;
    /**
     * Sets pixel color at given image coordinates.
     *
     * @abstract
     * @param {number} x
     * @param {number} y
     * @param {Color} color
     */
    abstract setImagePixelColor(x: number, y: number, color: Color): any;
    /**
     * @inheritDoc
     */
    abstract getAverageColor(): Color;
    /**
     * Returns resized instance of self.
     *
     * @abstract
     * @protected
     * @param {number} width
     * @param {number} height
     * @returns {Promise<ImageAdapterInterface>}
     */
    abstract resize(width: number, height: number): Promise<ImageAdapterInterface>;
    /**
     * @inheritDoc
     */
    abstract getResource(): Promise<any>;
    /**
     * Prepares blank image for {@link ImageAdapterInterface#getBlank} method.
     *
     * @abstract
     * @protected
     * @param {number} width
     * @param {number} height
     * @returns {Promise<ImageAdapterInterface>}
     */
    protected abstract prepareBlank(width: number, height: number): Promise<ImageAdapterInterface>;
    /**
     * @inheritDoc
     */
    getViewport(): Viewport;
    /**
     * @inheritDoc
     */
    setViewport(viewport: Viewport): this;
    /**
     * @inheritDoc
     */
    getBackgroundColor(): Color;
    /**
     * @inheritDoc
     */
    setBackgroundColor(color: Color): this;
    /**
     * @inheritDoc
     */
    getInterpolationMethod(): InterpolationMethod;
    /**
     * @inheritDoc
     */
    setInterpolationMethod(method: InterpolationMethod): this;
    /**
     * @inheritDoc
     */
    getVirtualPixelMethod(): VirtualPixelMethod;
    /**
     * @inheritDoc
     */
    setVirtualPixelMethod(method: VirtualPixelMethod): this;
    /**
     * @inheritDoc
     */
    getQuantumRange(): number;
    /**
     * @inheritDoc
     */
    getPixelColor(x: number, y: number): Color;
    /**
     * @inheritDoc
     */
    setPixelColor(x: number, y: number, color: Color): this;
    /**
     * @inheritDoc
     */
    getBlank(viewport: Viewport): Promise<ImageAdapterInterface>;
    /**
     * @inheritDoc
     */
    scale(scale: number): Promise<ImageAdapterInterface>;
    /**
     * Returns virtual pixel color.
     *
     * @param {number} x Image X-coordinate OUTSIDE of image bounds.
     * @param {number} y Image Y-coordinate OUTSIDE of image bounds.
     * @param {VirtualPixelMethod} method Virtual pixel method.
     * @returns {Color}
     */
    protected getVirtualPixelColor(x: number, y: number, method: VirtualPixelMethod): Color;
    /**
     * Returns interpolated pixel color.
     *
     * @param {number} x
     * @param {number} y
     * @param {InterpolationMethod} [interpolationMethod=this.interpolationMethod]
     * @returns {Color}
     */
    getInterpolatedPixelColor(x: number, y: number, interpolationMethod?: InterpolationMethod): Color;
    /**
     * Returns interpolated color by average of neighbors.
     *
     * @param {number} x
     * @param {number} y
     * @param {number} count
     * @returns {Color}
     */
    protected interpolateAverage(x: number, y: number, count?: number): Color;
    /**
     * Used to copy some props in methods that returns new instance.
     *
     * @param {ImageAdapterInterface} instance
     * @protected
     */
    protected duplicateProps(instance: ImageAdapterInterface): ImageAdapterInterface;
}
