import { Color } from "./types/Color";
import { BrowserCanvas } from "./types/BrowserCanvas";
import { WeightingFunction } from "./weightingFunction";
import { DefaultResampleFilter } from "./filter";
import { FilterPreset } from "./filter/FilterPreset";
/**
 * Return 1/x where x is perceptible (not unlimited or infinitesimal).
 *
 * @param x Number
 * @see {@link https://imagemagick.org/api/MagickCore/pixel-accessor_8h_source.html#l00234 PerceptibleReciprocal()}
 * at ImageMagick source.
 */
export declare function perceptibleReciprocal(x: number): number;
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
 * Converts degrees to radians.
 *
 * @param degrees Angle in degrees.
 * @returns Angle in radians.
 */
export declare function deg2rad(degrees: number): number;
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
export declare function preloadImg(src: string, img?: HTMLImageElement | null): Promise<HTMLImageElement>;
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
 * Returns weighting function by its name and factory arguments.
 *
 * @param factoryName Weighting function name.
 * @param factoryArgs Weighting function factory arguments.
 * @throws {@link InvalidArgument}
 */
export declare function createWeightingFunction(factoryName: string, factoryArgs: any[]): WeightingFunction;
/**
 * Creates resample filter using filter preset.
 *
 * @param preset Filter preset.
 * @param [blur=1] X-scale (blur-sharpen).
 * @param [windowSupport=null] Window support, usually equal to support (expert only).
 * @throws {@link InvalidArgument}
 */
export declare function createResampleFilterUsingPreset(preset: FilterPreset, blur?: number, windowSupport?: number | null): DefaultResampleFilter;
/**
 * Creates resample filter using filter preset name.
 *
 * @param presetName Name of filter preset.
 * @param [blur=1] X-scale (blur-sharpen).
 * @param [windowSupport=null] Window support, usually equal to support (expert only).
 * @throws {@link InvalidArgument}
 */
export declare function createResampleFilterByPresetName(presetName: string, blur?: number, windowSupport?: number | null): DefaultResampleFilter;
