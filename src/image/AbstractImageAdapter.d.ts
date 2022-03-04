import { ImageAdapter } from "./ImageAdapter";
import { Viewport } from "./Viewport";
import { VirtualPixelMethod } from "./VirtualPixelMethod";
import { InterpolationMethod } from "./InterpolationMethod";
import { Color } from "../types/Color";
/**
 * Abstract image class for ImageAdapter implementation.
 *
 * @category Image Adapter
 */
export declare abstract class AbstractImageAdapter<Concrete extends ImageAdapter<Concrete, ResourceType>, ResourceType = unknown> implements ImageAdapter<Concrete, ResourceType> {
    /**
     * Image width.
     */
    readonly width: number;
    /**
     * Image height.
     */
    readonly height: number;
    /**
     * Image virtual viewport.
     */
    protected viewport: Viewport;
    /**
     * Image background color.
     */
    protected backgroundColor: Color;
    /**
     * Image virtual pixel method.
     */
    protected virtualPixelMethod: VirtualPixelMethod;
    /**
     * Image quantum range (per channel).
     */
    protected quantumRange: number;
    /**
     * Image interpolation method.
     */
    protected interpolationMethod: InterpolationMethod;
    /**
     * @param width Image width.
     * @param height Image height.
     */
    protected constructor(width: number, height: number);
    /**
     * Returns pixel color at given **real** image coords. Image coords MUST be: x ∈ [0; width - 1], y ∈ [0; height - 1].
     *
     * @param x X image coordinate.
     * @param y Y image coordinate.
     * @returns Pixel color at given coordinates.
     */
    abstract getImagePixelColor(x: number, y: number): Color;
    /**
     * Sets pixel color at given **real** image coordinates.
     *
     * @param x X image coordinate.
     * @param y Y image coordinate.
     * @param color Pixel color.
     */
    abstract setImagePixelColor(x: number, y: number, color: Color): any;
    /**
     * @inheritDoc
     */
    abstract getAverageColor(): Color;
    /**
     * Returns resized instance of self.
     *
     * @param width New width.
     * @param height New height.
     * @returns New resized instance.
     */
    protected abstract resize(width: number, height: number): Promise<Concrete>;
    /**
     * @inheritDoc
     */
    abstract getResource(): Promise<ResourceType>;
    /**
     * Prepares blank image for {@link ImageAdapter.getBlank} method.
     *
     * @param width Image width.
     * @param height Image height.
     */
    protected abstract prepareBlank(width: number, height: number): Promise<Concrete>;
    /**
     * @inheritDoc
     */
    abstract commit(): Promise<Concrete>;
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
    getBlank(viewport: Viewport): Promise<Concrete>;
    /**
     * @inheritDoc
     */
    scale(scale: number): Promise<Concrete>;
    /**
     * Returns virtual pixel color.
     *
     * @param x Image X-coordinate OUTSIDE of image bounds.
     * @param y Image Y-coordinate OUTSIDE of image bounds.
     * @param method Virtual pixel method.
     * @returns Virtual pixel color.
     */
    protected getVirtualPixelColor(x: number, y: number, method: VirtualPixelMethod): Color;
    /**
     * @inheritDoc
     */
    getInterpolatedPixelColor(x: number, y: number, interpolationMethod?: InterpolationMethod): Color;
    /**
     * Returns interpolated color by average of neighbors.
     *
     * @param x X coordinate.
     * @param y Y coordinate.
     * @param count Number of pixels (both vertically and horizontally) to take in account.
     */
    protected interpolateAverage(x: number, y: number, count?: number): Color;
    /**
     * Used to copy some props in methods that returns new instance.
     *
     * @param instance Instance which props should be set.
     */
    protected duplicateProps(instance: Concrete): Concrete;
}
