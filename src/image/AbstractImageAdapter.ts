import ImageAdapterInterface from "./ImageAdapterInterface";
import Viewport from "./Viewport";
import VirtualPixelMethod from "./VirtualPixelMethod";
import InterpolationMethod from "./InterpolationMethod";
import {Color} from "../types/Color";

/**
 * @private
 * @param {number} x
 * @param {number} y
 * @param {number} width
 * @param {number} height
 * @returns {[number, number]}
 */
function getEdgeCoords(x: number, y: number, width: number, height: number): [number, number] {
    return [
        Math.max(0, Math.min(width - 1, x)),
        Math.max(0, Math.min(height - 1, y))
    ];
}

/**
 * @private
 * @param {number} x
 * @param {number} y
 * @param {number} width
 * @param {number} height
 * @returns {[number, number]}
 */
function getTileCoords(x: number, y: number, width: number, height: number): [number, number] {
    let rx = x % width,
        ry = y % height;

    return [
        rx < 0 ? width + rx : rx,
        ry < 0 ? height + ry : ry
    ];
}

/**
 * Abstract image class for ImageAdapterInterface implementation.
 *
 * @implements {ImageAdapterInterface}
 * @abstract
 */
export default abstract class AbstractImageAdapter implements ImageAdapterInterface {
    public readonly width: number;
    public readonly height: number;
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
    protected constructor(width: number, height: number) {
        this.width = width;
        this.height = height;
        this.viewport = new Viewport(0, 0, this.width - 1, this.height - 1);
        this.backgroundColor = [0, 0, 0, 0];
        this.virtualPixelMethod = VirtualPixelMethod.TRANSPARENT;
        this.quantumRange = 255;
        this.interpolationMethod = InterpolationMethod.INTEGER;
    }

    /**
     * Returns pixel color at given image coords. Image coords MUST be: x ∈ [0; width - 1], y ∈ [0; height - 1].
     *
     * @abstract
     * @param {number} x
     * @param {number} y
     * @returns {Color}
     */
    public abstract getImagePixelColor(x: number, y: number): Color;

    /**
     * Sets pixel color at given image coordinates.
     *
     * @abstract
     * @param {number} x
     * @param {number} y
     * @param {Color} color
     */
    public abstract setImagePixelColor(x: number, y: number, color: Color): any;

    /**
     * @inheritDoc
     */
    public abstract getAverageColor(): Color;

    /**
     * Returns resized instance of self.
     *
     * @abstract
     * @protected
     * @param {number} width
     * @param {number} height
     * @returns {Promise<ImageAdapterInterface>}
     */
    public abstract resize(width: number, height: number): Promise<ImageAdapterInterface>;

    /**
     * @inheritDoc
     */
    public abstract getResource(): Promise<any>;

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
    public getViewport(): Viewport {
        return this.viewport;
    }

    /**
     * @inheritDoc
     */
    public setViewport(viewport: Viewport): this {
        this.viewport = viewport;
        return this;
    }

    /**
     * @inheritDoc
     */
    public getBackgroundColor(): Color {
        return this.backgroundColor;
    }

    /**
     * @inheritDoc
     */
    public setBackgroundColor(color: Color): this {
        this.backgroundColor = color;
        return this;
    }

    /**
     * @inheritDoc
     */
    public getInterpolationMethod(): InterpolationMethod {
        return this.interpolationMethod;
    }

    /**
     * @inheritDoc
     */
    public setInterpolationMethod(method: InterpolationMethod): this {
        this.interpolationMethod = method;
        return this;
    }

    /**
     * @inheritDoc
     */
    public getVirtualPixelMethod(): VirtualPixelMethod {
        return this.virtualPixelMethod;
    }

    /**
     * @inheritDoc
     */
    public setVirtualPixelMethod(method: VirtualPixelMethod): this {
        this.virtualPixelMethod = method;
        return this;
    }

    /**
     * @inheritDoc
     */
    public getQuantumRange(): number {
        return this.quantumRange;
    }

    /**
     * @inheritDoc
     */
    public getPixelColor(x: number, y: number): Color {
        x = Math.floor(x - this.viewport.x1);
        y = Math.floor(y - this.viewport.y1);

        if (x >= 0 && x < this.width && y >= 0 && y < this.height) {
            return this.getImagePixelColor(x, y);
        }

        return this.getVirtualPixelColor(x, y, this.virtualPixelMethod);
    }

    /**
     * @inheritDoc
     */
    public setPixelColor(x: number, y: number, color: Color): this {
        x = Math.floor(x - this.viewport.x1);
        y = Math.floor(y - this.viewport.y1);

        if (x >= 0 && x < this.width && y >= 0 && y < this.height) {
            this.setImagePixelColor(x, y, color);

            return this;
        }

        throw new Error(`Given coords (${x}, ${y}) is out of image bounds`);
    }

    /**
     * @inheritDoc
     */
    public getBlank(viewport: Viewport): Promise<ImageAdapterInterface> {
        return this.prepareBlank(viewport.getWidth(), viewport.getHeight())
            .then(blank => {
                return this.duplicateProps(
                    blank.setViewport(viewport)
                );
            });
    }

    /**
     * @inheritDoc
     */
    public scale(scale: number): Promise<ImageAdapterInterface> {
        const viewport = this.viewport.clone();
        viewport.scale(scale);

        return this.resize(viewport.getWidth(), viewport.getHeight())
            .then(resized => {
                return this.duplicateProps(
                    resized.setViewport(viewport)
                );
            });
    }

    /**
     * Returns virtual pixel color.
     *
     * @param {number} x Image X-coordinate OUTSIDE of image bounds.
     * @param {number} y Image Y-coordinate OUTSIDE of image bounds.
     * @param {VirtualPixelMethod} method Virtual pixel method.
     * @returns {Color}
     */
    protected getVirtualPixelColor(x: number, y: number, method: VirtualPixelMethod): Color {
        let qr;

        switch (method) {
            case VirtualPixelMethod.BACKGROUND:
                return this.backgroundColor;

            case VirtualPixelMethod.EDGE:
                return this.getImagePixelColor(...getEdgeCoords(x, y, this.width, this.height));

            case VirtualPixelMethod.MIRROR:
                let [tx, ty] = getTileCoords(x, y, this.width * 2, this.height * 2);

                if (tx > this.width - 1) {
                    tx = this.width - (tx - this.width) - 1;
                }

                if (ty > this.height - 1) {
                    ty = this.height - (ty - this.height) - 1;
                }

                return this.getImagePixelColor(tx, ty);

            case VirtualPixelMethod.TILE:
                return this.getImagePixelColor(...getTileCoords(x, y, this.width, this.height));

            case VirtualPixelMethod.TRANSPARENT:
            default:
                return [0, 0, 0, 0];

            case VirtualPixelMethod.BLACK:
                return [0, 0, 0, this.quantumRange];

            case VirtualPixelMethod.WHITE:
                qr = this.quantumRange;
                return [qr, qr, qr, qr];
            case VirtualPixelMethod.GRAY:
                qr = this.quantumRange;
                const halfQr = Math.round(qr / 2);
                return [halfQr, halfQr, halfQr, qr];

            case VirtualPixelMethod.HORIZONTAL_TILE:
            case VirtualPixelMethod.HORIZONTAL_TILE_EDGE:
                if (y < 0 || y >= this.height) {
                    return method === VirtualPixelMethod.HORIZONTAL_TILE ? this.backgroundColor
                        : this.getImagePixelColor(...getEdgeCoords(x, y, this.width, this.height));
                }

                return this.getImagePixelColor(...getTileCoords(x, y, this.width, this.height));

            case VirtualPixelMethod.VERTICAL_TILE:
            case VirtualPixelMethod.VERTICAL_TILE_EDGE:
                if (x < 0 || x >= this.width) {
                    return method === VirtualPixelMethod.VERTICAL_TILE ? this.backgroundColor
                        : this.getImagePixelColor(...getEdgeCoords(x, y, this.width, this.height));
                }

                return this.getImagePixelColor(...getTileCoords(x, y, this.width, this.height));

            case VirtualPixelMethod.RANDOM:
                return this.getImagePixelColor(
                    Math.floor(Math.random() * this.width),
                    Math.floor(Math.random() * this.height)
                );
        }
    }

    /**
     * Returns interpolated pixel color.
     *
     * @param {number} x
     * @param {number} y
     * @param {InterpolationMethod} [interpolationMethod=this.interpolationMethod]
     * @returns {Color}
     */
    public getInterpolatedPixelColor(
        x: number,
        y: number,
        interpolationMethod: InterpolationMethod = this.interpolationMethod
    ): Color {
        switch (interpolationMethod) {
            case InterpolationMethod.AVERAGE:
                return this.interpolateAverage(x, y, 2);
            case InterpolationMethod.AVERAGE_9:
                return this.interpolateAverage(x, y, 3);
            case InterpolationMethod.AVERAGE_16:
                return this.interpolateAverage(x, y, 4);
            case InterpolationMethod.BACKGROUND:
                return this.backgroundColor;
            case InterpolationMethod.INTEGER:
            default:
                return this.getPixelColor(Math.floor(x), Math.floor(y));
        }
    }

    /**
     * Returns interpolated color by average of neighbors.
     *
     * @param {number} x
     * @param {number} y
     * @param {number} count
     * @returns {Color}
     */
    protected interpolateAverage(x: number, y: number, count: number = 2): Color {
        let startX, startY;

        switch (count) {
            case 2:
                startX = Math.floor(x);
                startY = Math.floor(y);
                break;

            case 3:
                startX = Math.floor(x + 0.5) - 1;
                startY = Math.floor(y + 0.5) - 1;
                break;
            case 4:
                startX = Math.floor(x) - 1;
                startY = Math.floor(y) - 1;
                break;

            default:
                throw new Error("Param 'count' must be integer between 2 and 4.");
        }

        const endX = startX + count;
        const endY = startY + count;
        let color = [0, 0, 0, 0];

        for (let Y = startY; Y < endY; Y++) {
            for (let X = startX; X < endX; X++) {
                this.getPixelColor(x, y).forEach((channel, i) => color[i] += channel);
            }
        }

        const gamma = 1 / (count * count);

        return color.map(channel => Math.round(channel * gamma)) as Color;
    }

    /**
     * Used to copy some props in methods that returns new instance.
     *
     * @param {ImageAdapterInterface} instance
     * @protected
     */
    protected duplicateProps(instance: ImageAdapterInterface): ImageAdapterInterface {
        return instance.setInterpolationMethod(this.interpolationMethod)
            .setVirtualPixelMethod(this.virtualPixelMethod)
            .setBackgroundColor(this.backgroundColor);
    }
}