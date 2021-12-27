import AbstractImageAdapter from "./AbstractImageAdapter";
import type ImageAdapterInterface from "./ImageAdapterInterface";
import {canvasToBlob, canvasToImg, makeCanvas, preloadImg} from "../util";
import {Color} from "../types/Color";
import {BrowserCanvas} from "../types/BrowserCanvas";
import {InvalidMethodCall} from "../exception";

/**
 * @returns {boolean}
 * @private
 */
function isOffscreenSupported(): boolean {
    return typeof OffscreenCanvas !== "undefined";
}

/**
 * @private
 * @param {OffscreenCanvas} offscreen
 * @return {HTMLCanvasElement}
 */
function offscreenToHtml(offscreen: OffscreenCanvas): HTMLCanvasElement {
    const html = document.createElement('canvas');
    html.width = offscreen.width;
    html.height = offscreen.height;
    html.getContext('2d').drawImage(offscreen, 0, 0);
    return html;
}

/**
 * @private
 * @param {HTMLCanvasElement} html
 * @return {OffscreenCanvas}
 */
function htmlToOffscreen(html: HTMLCanvasElement): OffscreenCanvas {
    if ('transferControlToOffscreen' in html) {
        return html.transferControlToOffscreen();
    }
    const offscreen = new OffscreenCanvas(html.width, html.height);
    offscreen.getContext('2d').drawImage(html, 0, 0);
    return offscreen;
}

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
    constructor(canvas: BrowserCanvas) {
        super(canvas.width, canvas.height);
        this.canvas     = canvas;
        this.imageData  = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height);
        this.data       = this.imageData.data;
    }

    /**
     * @param {Exclude<CanvasImageSource, SVGImageElement>} image
     * @returns {Canvas}
     */
    public static createFromImage(image: Exclude<CanvasImageSource, SVGImageElement>): Canvas {
        const canvas = makeCanvas(image.width, image.height);
        canvas.getContext('2d').drawImage(image, 0, 0);
        return new Canvas(canvas);
    }

    /**
     *
     * @param {string} url
     * @returns {Promise<Canvas>}
     */
    public static createFromUrl(url): Promise<Canvas> {
        return preloadImg(url)
            .then(img => this.createFromImage(img));
    }

    /**
     *
     * @param {Blob} blob
     * @returns {Promise<Canvas>}
     */
    public static createFromBlob(blob: Blob): Promise<Canvas> {
        return createImageBitmap(blob)
            .then(bitmap => this.createFromImage(bitmap));
    }

    /**
     *
     * @param x
     * @param y
     */
    public getImagePixelColor(x: number, y: number): Color {
        const offset = (y * this.width + x) * 4;

        return Array.prototype.slice.call(
            this.data,
            offset,
            offset + 4
        );
    }

    /**
     * @inheritDoc
     */
    public setImagePixelColor(x: number, y: number, color: Color): void {
        const offset = (y * this.width + x) * 4;

        color.forEach((channel, i) => this.data[offset + i] = channel);
    }

    /**
     * @inheritDoc
     */
    public getAverageColor(): Color {
        const canvas = makeCanvas(1, 1);
        canvas.getContext('2d').drawImage(this.canvas, 0, 0, this.width, this.height, 0, 0, 1, 1);
        return Array.prototype.slice.call(
            canvas.getContext('2d').getImageData(0, 0, 1, 1).data
        );
    }

    /**
     * @returns {Promise<ImageAdapterInterface>}
     */
    public resize(width: number, height: number): Promise<Canvas> {
        return this.sync()
            .then(() => {
                const dst = makeCanvas(width, height);
                dst.getContext('2d').drawImage(this.canvas, 0, 0, this.width, this.height, 0, 0, width, height);
                return new Canvas(dst);
            });
    }

    /**
     * @returns {Promise<BrowserCanvas>}
     */
    public getResource(): Promise<BrowserCanvas> {
        return this.sync()
            .then(() => {
                return this.canvas;
            });
    }

    /**
     * @returns {Promise<HTMLCanvasElement>}
     */
    public getCanvasElement(): Promise<HTMLCanvasElement> {
        return this.getResource()
            .then(canvas => {
                if (canvas instanceof HTMLCanvasElement) {
                    return canvas;
                }
                return offscreenToHtml(canvas);
            });
    }

    /**
     * @returns {Promise<OffscreenCanvas>}
     */
    public getOffscreenCanvas(): Promise<OffscreenCanvas> {
        if (!isOffscreenSupported()) {
            throw new InvalidMethodCall(`Offscreen canvas is not supported in your environment.`);
        }

        return this.getResource()
            .then(canvas => {
                if (canvas instanceof OffscreenCanvas) {
                    return canvas;
                }
                return htmlToOffscreen(canvas);
            });
    }

    /**
     * @returns {Promise<HTMLImageElement>}
     */
    public getImageElement(): Promise<HTMLImageElement> {
        return this.getResource()
            .then(canvas => canvasToImg(canvas));
    }

    /**
     *
     * @param {string} [type]
     * @param {number} [quality]
     * @returns {Promise<Blob>}
     */
    public getBlob(type?: string, quality?: number): Promise<Blob> {
        return this.getResource()
            .then(canvas => canvasToBlob(canvas, type, quality));
    }

    /**
     * @inheritDoc
     */
    protected prepareBlank(width: number, height: number): Promise<ImageAdapterInterface> {
        return Promise.resolve(
            new Canvas(makeCanvas(width, height))
        );
    }

    /**
     * @returns {Promise<Canvas>}
     */
    protected sync(): Promise<ImageAdapterInterface> {
        this.canvas.getContext('2d').putImageData(this.imageData, 0, 0);
        return Promise.resolve(this);
    }
}