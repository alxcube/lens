import AbstractImageAdapter from "./AbstractImageAdapter";
import type ImageAdapterInterface from "./ImageAdapterInterface";
import {makeCanvas, preloadImg} from "../util";
import {Color} from "../types/Color";
import {BrowserCanvas} from "../types/BrowserCanvas";
import InvalidArgument from "../exception/InvalidArgument";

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
        const dst = makeCanvas(width, height);
        dst.getContext('2d').drawImage(this.canvas, 0, 0, this.width, this.height, 0, 0, width, height);
        return Promise.resolve(new Canvas(dst));
    }

    /**
     * @returns {Promise<BrowserCanvas>}
     */
    public getResource(as: 'offscreen-canvas' | 'canvas' = null): Promise<BrowserCanvas> {
        return this.sync()
            .then(() => {
                if (as === null) {
                    return this.canvas;
                } else if (isOffscreenSupported()) {
                    if (as === 'offscreen-canvas') {
                        return this.canvas instanceof OffscreenCanvas ? this.canvas : htmlToOffscreen(this.canvas);
                    } else {
                        return this.canvas instanceof OffscreenCanvas ? offscreenToHtml(this.canvas) : this.canvas;
                    }
                } else {
                    if (as === 'offscreen-canvas') {
                        throw new InvalidArgument(`Offscreen canvas is not supported by browser`);
                    } else {
                        return this.canvas;
                    }
                }
            });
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