import {EPSILON} from "./constants";
import {Color} from "./types/Color";
import {BrowserCanvas} from "./types/BrowserCanvas";

/**
 * Return 1/x where x is perceptible (not unlimited or infinitesimal).
 *
 * @param {number} x
 * @returns {number}
 * @see {@link https://imagemagick.org/api/MagickCore/pixel-accessor_8h_source.html#l00234 PerceptibleReciprocal()}
 * at ImageMagick source.
 */
export function perceptibleReciprocal(x: number): number {
    const sign = x < 0 ? -1 : 1;

    if (sign * x >= EPSILON) {
        return 1 / x;
    }

    return sign / EPSILON;
}

/**
 * Blends two colors by given weights.
 *
 * @param {Color} color1 First color to blend.
 * @param {number} weight1 First color's weight.
 * @param {Color} color2 Second color to blend.
 * @param {number|null} [weight2] Second color's weight. If not passed -- will be calculated as 1 - weight1.
 * @returns {Color} Color blending result.
 */
export function blendColors(
    color1: Color,
    weight1: number,
    color2: Color,
    weight2: number = null
): Color {
    if (weight2 === null) {
        weight2 = 1 - weight1;
    }

    let result: Color = [0, 0, 0, 0];

    for (let i = 0; i < 4; i++) {
        result[i] = Math.round(color1[i] * weight1 + color2[i] * weight2);
    }

    return result;
}

/**
 * Converts radians to degrees
 *
 * @param {number} radians
 * @returns {number}
 */
export function rad2deg(radians: number): number {
    return 180 * radians / Math.PI;
}

/**
 * Converts degrees to radians
 *
 * @param {number} degrees
 * @returns {number}
 */
export function deg2rad(degrees: number): number {
    return Math.PI * degrees / 180;
}

/**
 * Creates canvas
 *
 * @param {number} width
 * @param {number} height
 * @param {boolean} [forceOnscreen=false]
 * @returns {BrowserCanvas}
 */
export function makeCanvas(width: number, height: number, forceOnscreen: boolean = false): BrowserCanvas {
    if (typeof OffscreenCanvas === 'undefined' || forceOnscreen) {
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        return canvas;
    }

    return new OffscreenCanvas(width, height);
}

/**
 * @param {string} src
 * @param {HTMLImageElement|null} [img=null]
 * @returns {Promise<HTMLImageElement>}
 */
export function preloadImg(src: string, img: HTMLImageElement = null): Promise<HTMLImageElement> {
    img = img || new Image();

    return new Promise((resolve, reject) => {
        img.onload = () => {
            img.onload = null;
            img.onerror = null;
            resolve(img);
        };

        img.onerror = () => reject(new Error("Couldn't load image"));

        img.src = src;
    });
}

/**
 * @param {BrowserCanvas} canvas
 * @param {HTMLImageElement|null} [img=null]
 * @returns {Promise<HTMLImageElement>}
 */
export function canvasToImg(canvas: BrowserCanvas, img: HTMLImageElement = null) {
    if (canvas instanceof HTMLCanvasElement) {
        return preloadImg(canvas.toDataURL(), img);
    } else {
        const domCanvas = makeCanvas(canvas.width, canvas.height, true) as HTMLCanvasElement;
        domCanvas.getContext('2d').drawImage(canvas, 0, 0);
        return preloadImg(domCanvas.toDataURL(), img);
    }
}

/**
 *
 * @param {BrowserCanvas} canvas
 * @param {string} [type]
 * @param {number} [quality]
 */
export function canvasToBlob(canvas: BrowserCanvas, type?: string, quality?: number): Promise<Blob> {
    if (canvas instanceof HTMLCanvasElement) {
        return new Promise<Blob>(resolve => canvas.toBlob(resolve, type, quality));
    } else {
        return canvas.convertToBlob({type, quality});
    }
}