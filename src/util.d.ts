/// <reference types="offscreencanvas" />
import { Color } from "./types/Color";
import { BrowserCanvas } from "./types/BrowserCanvas";
/**
 * Blends two colors by given weights.
 *
 * @param color1 First color to blend.
 * @param color2 Second color to blend.
 * @param [weight1=0.5] First color's weight.
 * @param [weight2] Second color's weight. If not passed -- will be calculated as 1 - weight1.
 * @returns Color blending result.
 */
export declare function blendColors(color1: Color, color2: Color, weight1?: number, weight2?: number | null): Color;
/**
 * Creates canvas.
 *
 * @param width Canvas width.
 * @param height Canvas height.
 * @param [forceOnscreen=false] Force to create HTMLCanvasElement.
 * @returns HTMLCanvasElement or OffscreenCanvas.
 */
export declare function makeCanvas(width: number, height: number, forceOnscreen?: boolean): BrowserCanvas;
/**
 * Preloads image.
 *
 * @param src Image url/data-url.
 * @param [img=null] Use specified HTMLImageElement as preloader. Creates new if null.
 * @returns Promise resolving preloaded HTMLImageElement.
 */
export declare function preloadHtmlImage(src: string, img?: HTMLImageElement | null): Promise<HTMLImageElement>;
/**
 * Converts canvas image to HTMLImageElement.
 *
 * @param canvas HTML5 canvas or OffscreenCanvas.
 * @param [img=null] Use given image as result.
 * @returns Preloaded image element.
 */
export declare function canvasToImg(canvas: BrowserCanvas, img?: HTMLImageElement | null): Promise<HTMLImageElement>;
/**
 * Converts canvas contents to image blob.
 *
 * @param canvas Browser canvas.
 * @param [type] Optional image type. Defaults to png.
 * @param [quality] Optional image quality.
 */
export declare function canvasToBlob(canvas: BrowserCanvas, type?: string, quality?: number): Promise<Blob>;
/**
 * Checks for OffscreenCanvas support.
 */
export declare function isOffscreenCanvasSupported(): boolean;
/**
 * Returns canvas 2d rendering context.
 *
 * @param canvas
 * @throws {@link LensException} When can't get context.
 */
export declare function getCanvas2dContext(canvas: BrowserCanvas): CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;
/**
 * Converts OffscreenCanvas object to HTMLCanvasElement
 *
 * @param offscreen Offscreen canvas.
 * @return HTML Canvas.
 */
export declare function offscreenCanvasToCanvasElement(offscreen: OffscreenCanvas): HTMLCanvasElement;
/**
 * Converts HTMLCanvasElement to OffscreenCanvas.
 *
 * @param html HTML Canvas.
 * @return Offscreen canvas.
 */
export declare function canvasElementToOffscreenCanvas(html: HTMLCanvasElement): OffscreenCanvas;
