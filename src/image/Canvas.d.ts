/// <reference types="offscreencanvas" />
import { AbstractImageAdapter } from "./AbstractImageAdapter";
import { ImageAdapter } from "./ImageAdapter";
import { BrowserCanvas } from "../types/BrowserCanvas";
import { Color } from "../types/Color";
/**
 * ImageAdapter implementation for distortion using HTML5 Canvas objects.
 *
 * @category Image Adapter
 */
export declare class Canvas extends AbstractImageAdapter<Canvas, BrowserCanvas> implements ImageAdapter<Canvas, BrowserCanvas> {
    /**
     * Browser canvas (HTMLCanvasElement or OffscreenCanvas) with image resource.
     */
    protected canvas: BrowserCanvas;
    /**
     * ImageData object to work with.
     */
    protected imageData: ImageData;
    /**
     * ImageData.data array stored for faster access.
     */
    protected data: Uint8ClampedArray;
    /**
     * @param canvas HTML5 Canvas or offscreen canvas with image data.
     */
    constructor(canvas: BrowserCanvas);
    /**
     * Creates new instance using CanvasImageSource.
     *
     * @param image Any CanvasImageSource.
     * @returns Canvas instance.
     */
    static createFromImage(image: Exclude<CanvasImageSource, SVGImageElement> | OffscreenCanvas): Canvas;
    /**
     * Asynchronously creates Canvas instance from image url.
     * @param url Image url.
     * @returns Promise resolving new Canvas instance.
     */
    static createFromUrl(url: string): Promise<Canvas>;
    /**
     * Asynchronously creates Canvas instance from Blob or File.
     * @param blob Image blob/file.
     * @returns Promise resolving new Canvas instance.
     */
    static createFromBlob(blob: Blob): Promise<Canvas>;
    /**
     * @inheritDoc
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
     * @inheritDoc
     */
    protected resize(width: number, height: number): Promise<Canvas>;
    /**
     * @inheritDoc
     */
    getResource(): Promise<BrowserCanvas>;
    /**
     * Returns promise resolving html5 canvas node containing image.
     */
    getCanvasElement(): Promise<HTMLCanvasElement>;
    /**
     * Returns promise resolving OffscreenCanvas object containing image (if supported by environment).
     */
    getOffscreenCanvas(): Promise<OffscreenCanvas>;
    /**
     * Promise resolving HTMLImageElement node containing image.
     */
    getImageElement(): Promise<HTMLImageElement>;
    /**
     * Returns promise resolving image blob.
     *
     * @param [type] Optional image type. Defaults to png.
     * @param [quality] Optional image quality.
     */
    getBlob(type?: string, quality?: number): Promise<Blob>;
    /**
     * @inheritDoc
     */
    protected prepareBlank(width: number, height: number): Promise<Canvas>;
    /**
     * Used internally to put ImageData back to canvas object before retrieving result image.
     */
    protected sync(): Promise<Canvas>;
}
