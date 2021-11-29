import AbstractImageAdapter from "./AbstractImageAdapter";
import type ImageAdapterInterface from "./ImageAdapterInterface";
import { Color } from "../types/Color";
import { BrowserCanvas } from "../types/BrowserCanvas";
/**
 * ImageAdapterInterface implementation for distortion using HTML5 Canvas objects.
 *
 * @implements {ImageAdapterInterface}
 * @extends AbstractImageAdapter
 */
export default class Canvas extends AbstractImageAdapter implements ImageAdapterInterface {
    protected canvas: BrowserCanvas;
    protected imageData: ImageData;
    protected data: Uint8ClampedArray;
    /**
     *
     * @param {BrowserCanvas} canvas
     */
    constructor(canvas: BrowserCanvas);
    /**
     * @param {Exclude<CanvasImageSource, SVGImageElement>} image
     * @returns {Canvas}
     */
    static createFromImage(image: Exclude<CanvasImageSource, SVGImageElement>): Canvas;
    /**
     *
     * @param {string} url
     * @returns {Promise<Canvas>}
     */
    static createFromUrl(url: any): Promise<Canvas>;
    /**
     *
     * @param x
     * @param y
     */
    getImagePixelColor(x: number, y: number): Color;
    /**
     * @inheritDoc
     */
    setImagePixelColor(x: number, y: number, color: Color): void;
    /**
     * @inheritDoc
     */
    getAverageColor(): Color;
    /**
     * @returns {Promise<ImageAdapterInterface>}
     */
    resize(width: number, height: number): Promise<Canvas>;
    /**
     * @returns {Promise<BrowserCanvas>}
     */
    getResource(as?: 'offscreen-canvas' | 'canvas'): Promise<BrowserCanvas>;
    /**
     * @inheritDoc
     */
    protected prepareBlank(width: number, height: number): Promise<ImageAdapterInterface>;
    /**
     * @returns {Promise<Canvas>}
     */
    protected sync(): Promise<ImageAdapterInterface>;
}
