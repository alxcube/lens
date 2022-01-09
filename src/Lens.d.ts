import type ImageAdapterInterface from "./image/ImageAdapterInterface";
import Distortion from "./distortion/Distortion";
import type { DistortionOptions } from "./types/DistortionOptions";
import type { DistortionResult } from "./types/DistortionResult";
import type ReversePixelMapperInterface from "./distortion/ReversePixelMapperInterface";
import type ResamplerInterface from "./resampler/ResamplerInterface";
import { FilterName } from "./types/FilterName";
import type FilterInterface from "./filter/FilterInterface";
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
    distort(image: object | ImageAdapterInterface | Promise<ImageAdapterInterface>, distortion: Distortion | string, args: number[], options?: Partial<DistortionOptions>): Promise<DistortionResult>;
    /**
     * Distorts image using distortion object (reverse pixel mapper).
     *
     * @param image Image to distort.
     * @param distortion Prepared distortion object (reverse pixel mapper).
     * @param [options] Distortion options.
     */
    distort(image: object | ImageAdapterInterface | Promise<ImageAdapterInterface>, distortion: ReversePixelMapperInterface, options?: Partial<DistortionOptions>): Promise<DistortionResult>;
    /**
     * Resolves image adapter as promise.
     *
     * @param image Image in one of supported forms.
     */
    protected resolveImageAdapter(image: object | ImageAdapterInterface | Promise<ImageAdapterInterface>): Promise<ImageAdapterInterface>;
    /**
     * Resolves pixel mapper instance.
     *
     * @param distortion Registered distortion name.
     * @param args Distortion arguments.
     * @param image Image being distorted.
     */
    protected resolvePixelMapper(distortion: string | Distortion, args: number[], image: ImageAdapterInterface): ReversePixelMapperInterface;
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
    protected resolveResampler(image: ImageAdapterInterface, distortion: ReversePixelMapperInterface, options: DistortionOptions): ResamplerInterface;
    /**
     * Resolves resample filter for resampler.
     *
     * @param filter Filter option value.
     */
    protected resolveFilter(filter: string | FilterName | FilterInterface | FilterPreset): FilterInterface;
    /**
     * Sets image adapter's options from given distortion options.
     *
     * @param image Image adapter.
     * @param options Distortion options.
     */
    protected setupImageAdapterOptions(image: ImageAdapterInterface, options: DistortionOptions): ImageAdapterInterface;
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
