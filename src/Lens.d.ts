import type ImageAdapter from "./image/ImageAdapter";
import Distortion from "./distortion/Distortion";
import type { DistortionOptions } from "./types/DistortionOptions";
import type { DistortionResult } from "./types/DistortionResult";
import type ReversePixelMapper from "./distortion/ReversePixelMapper";
import type ColorResampler from "./resampler/ColorResampler";
import { FilterName } from "./filter/FilterName";
import type ResampleFilter from "./filter/ResampleFilter";
import type { FilterPreset } from "./types";
import { Viewport } from "./image";
/**
 * Lens class. Handles image distortion flow.
 */
export default class Lens {
    /**
     * Default instance options.
     */
    defaultOptions: DistortionOptions;
    /**
     * @param [options={}] Default options to use.
     */
    constructor(options?: Partial<DistortionOptions>);
    /**
     * Distorts image using distortion name and arguments.
     *
     * @param image Image to distort.
     * @param distortion Distortion name.
     * @param args Distortion arguments.
     * @param [options] Distortion options.
     */
    distort<ConcreteAdapter extends ImageAdapter<ConcreteAdapter>>(image: object | ImageAdapter<ConcreteAdapter> | Promise<ImageAdapter<ConcreteAdapter>>, distortion: Distortion | string, args: number[], options?: Partial<DistortionOptions>): Promise<DistortionResult<ConcreteAdapter>>;
    /**
     * Distorts image using distortion object (reverse pixel mapper).
     *
     * @param image Image to distort.
     * @param distortion Prepared distortion object (reverse pixel mapper).
     * @param [options] Distortion options.
     */
    distort<ConcreteAdapter extends ImageAdapter<ConcreteAdapter>>(image: object | ImageAdapter<ConcreteAdapter> | Promise<ImageAdapter<ConcreteAdapter>>, distortion: ReversePixelMapper, options?: Partial<DistortionOptions>): Promise<DistortionResult<ConcreteAdapter>>;
    /**
     * Resolves image adapter as promise.
     *
     * @param image Image in one of supported forms.
     */
    protected resolveImageAdapter<ConcreteAdapter extends ImageAdapter<ConcreteAdapter>>(image: object | ImageAdapter<ConcreteAdapter> | Promise<ImageAdapter<ConcreteAdapter>>): Promise<ImageAdapter<ConcreteAdapter>>;
    /**
     * Resolves pixel mapper instance.
     *
     * @param distortion Registered distortion name.
     * @param args Distortion arguments.
     * @param image Image being distorted.
     */
    protected resolvePixelMapper<ConcreteAdapter extends ImageAdapter<ConcreteAdapter>>(distortion: string | Distortion, args: number[], image: ImageAdapter<ConcreteAdapter>): ReversePixelMapper;
    /**
     * Merges provided options with instance default options.
     *
     * @param options Distortion options.
     * @returns Merged distortion options.
     */
    protected mergeOptions(options?: Partial<DistortionOptions>): DistortionOptions;
    /**
     * Resolves resampler object.
     *
     * @param image Image being distorted.
     * @param distortion Distortion object (reverse pixel mapper).
     * @param options Distortion options.
     */
    protected resolveResampler<ConcreteAdapter extends ImageAdapter<ConcreteAdapter>>(image: ImageAdapter<ConcreteAdapter>, distortion: ReversePixelMapper, options: DistortionOptions): ColorResampler;
    /**
     * Resolves resample filter for resampler.
     *
     * @param filter Filter option value.
     * @param [blur=1] Filter blur. Ignored if filter is instance of {@link ResampleFilter}
     * @param [windowSupport=null] Filter window support. Ignored if filter is instance of {@link ResampleFilter}
     */
    protected resolveFilter(filter: string | FilterName | ResampleFilter | FilterPreset, blur?: number, windowSupport?: number | null): ResampleFilter;
    /**
     * Sets image adapter's options from given distortion options.
     *
     * @param image Image adapter.
     * @param options Distortion options.
     */
    protected setupImageAdapterOptions<ConcreteAdapter extends ImageAdapter<ConcreteAdapter>>(image: ImageAdapter<ConcreteAdapter>, options: DistortionOptions): ImageAdapter<ConcreteAdapter>;
    /**
     * Resolves viewport setting for distortion processor from distortion option value.
     *
     * @param viewport {@link DistortionOptions.viewport} value.
     */
    protected resolveViewportOption(viewport: Viewport | 'bestFit' | true | null | {
        x1: number;
        y1: number;
        x2: number;
        y2: number;
    }): Viewport | 'bestFit' | true | null;
}
