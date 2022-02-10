/**
 * Binds supported browser image interfaces to corresponding factories for convenience.
 * @module
 * @internal
 */

import {Canvas} from "./image/Canvas";
import {bind} from "./image/adaptersContainer";

if (typeof HTMLCanvasElement !== 'undefined') {
    bind(HTMLCanvasElement, (canvas: HTMLCanvasElement): Canvas => new Canvas(canvas));

    // Suppose we are in browser so also bind factory for blob
    if (typeof Blob !== "undefined") {
        bind(Blob, (blob: Blob): Promise<Canvas> => Canvas.createFromBlob(blob));
    }
}

if (typeof OffscreenCanvas !== 'undefined') {
    bind(OffscreenCanvas, (canvas: OffscreenCanvas): Canvas => new Canvas(canvas));
}

if (typeof HTMLImageElement !== 'undefined') {
    bind(HTMLImageElement, (img: HTMLImageElement): Canvas => Canvas.createFromImage(img));
}

if (typeof ImageBitmap !== 'undefined') {
    bind(ImageBitmap, (img: ImageBitmap): Canvas => Canvas.createFromImage(img));
}