import { Color } from "./types/Color";
import { BrowserCanvas } from "./types/BrowserCanvas";
/**
 * Return 1/x where x is perceptible (not unlimited or infinitesimal).
 *
 * @param {number} x
 * @returns {number}
 * @see {@link https://imagemagick.org/api/MagickCore/pixel-accessor_8h_source.html#l00234 PerceptibleReciprocal()}
 * at ImageMagick source.
 */
export declare function perceptibleReciprocal(x: number): number;
/**
 * Blends two colors by given weights.
 *
 * @param {Color} color1 First color to blend.
 * @param {number} weight1 First color's weight.
 * @param {Color} color2 Second color to blend.
 * @param {number|null} [weight2] Second color's weight. If not passed -- will be calculated as 1 - weight1.
 * @returns {Color} Color blending result.
 */
export declare function blendColors(color1: Color, weight1: number, color2: Color, weight2?: number): Color;
/**
 * Converts radians to degrees
 *
 * @param {number} radians
 * @returns {number}
 */
export declare function rad2deg(radians: number): number;
/**
 * Converts degrees to radians
 *
 * @param {number} degrees
 * @returns {number}
 */
export declare function deg2rad(degrees: number): number;
/**
 * Creates canvas
 *
 * @param {number} width
 * @param {number} height
 * @param {boolean} [forceOnscreen=false]
 * @returns {BrowserCanvas}
 */
export declare function makeCanvas(width: number, height: number, forceOnscreen?: boolean): BrowserCanvas;
/**
 * @param {string} src
 * @param {HTMLImageElement|null} [img=null]
 * @returns {Promise<HTMLImageElement>}
 */
export declare function preloadImg(src: string, img?: HTMLImageElement): Promise<HTMLImageElement>;
/**
 * @param {BrowserCanvas} canvas
 * @param {HTMLImageElement|null} [img=null]
 * @returns {Promise<HTMLImageElement>}
 */
export declare function canvasToImg(canvas: BrowserCanvas, img?: HTMLImageElement): Promise<HTMLImageElement>;
/**
 *
 * @param {BrowserCanvas} canvas
 * @param {string} [type]
 * @param {number} [quality]
 */
export declare function canvasToBlob(canvas: BrowserCanvas, type?: string, quality?: number): Promise<Blob>;
