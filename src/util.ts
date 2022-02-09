import {EPSILON} from "./constants";
import {Color} from "./types/Color";
import {BrowserCanvas} from "./types/BrowserCanvas";
import {getWeightingFunctionFactory, WeightingFunction} from "./weightingFunction";
import {DefaultResampleFilter, getFilterPreset} from "./filter";
import {FilterPreset} from "./filter/FilterPreset";

/**
 * Return 1/x where x is perceptible (not unlimited or infinitesimal).
 *
 * @param x Number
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
 * @param color1 First color to blend.
 * @param color2 Second color to blend.
 * @param [weight1=0.5] First color's weight.
 * @param [weight2] Second color's weight. If not passed -- will be calculated as 1 - weight1.
 * @returns Color blending result.
 */
export function blendColors(
    color1: Color,
    color2: Color,
    weight1: number = 0.5,
    weight2: number|null = null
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
 * Converts degrees to radians.
 *
 * @param degrees Angle in degrees.
 * @returns Angle in radians.
 */
export function deg2rad(degrees: number): number {
    return Math.PI * degrees / 180;
}

/**
 * Creates canvas.
 *
 * @param width Canvas width.
 * @param height Canvas height.
 * @param [forceOnscreen=false] Force to create HTMLCanvasElement.
 * @returns HTMLCanvasElement or OffscreenCanvas.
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
 * Preloads image.
 *
 * @param src Image url/data-url.
 * @param [img=null] Use specified HTMLImageElement as preloader. Creates new if null.
 * @returns Promise resolving preloaded HTMLImageElement.
 */
export function preloadImg(src: string, img: HTMLImageElement|null = null): Promise<HTMLImageElement> {
    img = img || new Image();

    return new Promise((resolve, reject) => {
        img!.onload = () => {
            img!.onload = null;
            img!.onerror = null;
            resolve(img!);
        };

        img!.onerror = () => reject(new Error("Couldn't load image"));

        img!.src = src;
    });
}

/**
 * Converts canvas image to HTMLImageElement.
 *
 * @param canvas HTML5 canvas or OffscreenCanvas.
 * @param [img=null] Use given image as result.
 * @returns Preloaded image element.
 */
export function canvasToImg(canvas: BrowserCanvas, img: HTMLImageElement|null = null): Promise<HTMLImageElement> {
    if (canvas instanceof HTMLCanvasElement) {
        return preloadImg(canvas.toDataURL(), img);
    } else {
        const domCanvas = makeCanvas(canvas.width, canvas.height, true) as HTMLCanvasElement;
        domCanvas.getContext('2d')!.drawImage(canvas, 0, 0);
        return preloadImg(domCanvas.toDataURL(), img);
    }
}

/**
 * Converts canvas contents to image blob.
 *
 * @param canvas Browser canvas.
 * @param [type] Optional image type. Defaults to png.
 * @param [quality] Optional image quality.
 */
export function canvasToBlob(canvas: BrowserCanvas, type?: string, quality?: number): Promise<Blob> {
    if (canvas instanceof HTMLCanvasElement) {
        return new Promise<Blob>(resolve => canvas.toBlob(resolve as BlobCallback, type, quality));
    } else {
        return canvas.convertToBlob({type, quality});
    }
}

/**
 * Returns weighting function by its name and factory arguments.
 *
 * @param factoryName Weighting function name.
 * @param factoryArgs Weighting function factory arguments.
 * @throws {@link InvalidArgument}
 */
export function createWeightingFunction(factoryName: string, factoryArgs: any[]): WeightingFunction {
    return getWeightingFunctionFactory(factoryName).apply(null, factoryArgs);
}

/**
 * Creates resample filter using filter preset.
 *
 * @param preset Filter preset.
 * @param [blur=1] X-scale (blur-sharpen).
 * @param [windowSupport=null] Window support, usually equal to support (expert only).
 * @throws {@link InvalidArgument}
 */
export function createResampleFilterUsingPreset(
    preset: FilterPreset,
    blur: number = 1,
    windowSupport: number|null = null
): DefaultResampleFilter {
    return new DefaultResampleFilter(
        createWeightingFunction(preset.filterFunctionFactory, preset.filterFunctionFactoryArgs),
        createWeightingFunction(preset.windowFunctionFactory, preset.windowFunctionFactoryArgs),
        preset.support,
        preset.scale,
        blur,
        windowSupport
    );
}

/**
 * Creates resample filter using filter preset name.
 *
 * @param presetName Name of filter preset.
 * @param [blur=1] X-scale (blur-sharpen).
 * @param [windowSupport=null] Window support, usually equal to support (expert only).
 * @throws {@link InvalidArgument}
 */
export function createResampleFilterByPresetName(
    presetName: string,
    blur: number = 1,
    windowSupport: number|null = null
): DefaultResampleFilter {
    const preset = getFilterPreset(presetName);
    return createResampleFilterUsingPreset(preset, blur, windowSupport);
}