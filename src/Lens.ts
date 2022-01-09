import type ImageAdapterInterface from "./image/ImageAdapterInterface";
import Distortion from "./distortion/Distortion";
import type {DistortionOptions} from "./types/DistortionOptions";
import type {DistortionResult} from "./types/DistortionResult";
import type ReversePixelMapperInterface from "./distortion/ReversePixelMapperInterface";
import {resolve as resolveImageAdapter} from "./image/adaptersContainer";
import {getDistortionFactory} from "./distortion/registry";
import defaultOptions from "./defaultOptions";
import type ResamplerInterface from "./resampler/ResamplerInterface";
import {FilterName} from "./types/FilterName";
import type FilterInterface from "./filter/FilterInterface";
import {createFilterByPresetName, createFilterUsingPreset} from "./filter/filterPresets";
import EllipticalWeightedAverage from "./resampler/EllipticalWeightedAverage";
import Point from "./resampler/Point";
import DistortionProcessor from "./distortion/DistortionProcessor";
import type {FilterPreset} from "./types";
import {Viewport} from "./image";

/**
 * Merges distortion options.
 *
 * @param options Distortion options (will override default options).
 * @param defaultOptions Default distortion options.
 * @returns Merged distortion options.
 * @internal
 */
function mergeOptions(options: Partial<DistortionOptions>, defaultOptions: DistortionOptions): DistortionOptions {
    return Object.assign({}, defaultOptions, options);
}

/**
 * Lens class. Handles image distortion flow.
 */
export default class Lens {
    /**
     * Default instance options.
     */
    public defaultOptions: DistortionOptions;

    /**
     * @param [options={}] Default options to use.
     */
    constructor(options: Partial<DistortionOptions> = {}) {
        this.defaultOptions = mergeOptions(options, defaultOptions);
    }

    /**
     * Distorts image using distortion name and arguments.
     *
     * @param image Image to distort.
     * @param distortion Distortion name.
     * @param args Distortion arguments.
     * @param [options] Distortion options.
     */
    public distort(
        image: object|ImageAdapterInterface|Promise<ImageAdapterInterface>,
        distortion: Distortion|string,
        args: number[],
        options?: Partial<DistortionOptions>
    ): Promise<DistortionResult>;

    /**
     * Distorts image using distortion object (reverse pixel mapper).
     *
     * @param image Image to distort.
     * @param distortion Prepared distortion object (reverse pixel mapper).
     * @param [options] Distortion options.
     */
    public distort(
        image: object|ImageAdapterInterface|Promise<ImageAdapterInterface>,
        distortion: ReversePixelMapperInterface,
        options?: Partial<DistortionOptions>
    ): Promise<DistortionResult>;

    public distort(
        image: object|ImageAdapterInterface|Promise<ImageAdapterInterface>,
        distortion: Distortion|string|ReversePixelMapperInterface,
        args?: number[]|Partial<DistortionOptions>,
        options?: Partial<DistortionOptions>
    ): Promise<DistortionResult> {
        return this.resolveImageAdapter(image)
            .then(imageAdapter => {
                if (Array.isArray(args)) {
                    options = options || {};
                } else {
                    options = options || args || {};
                    args = [];
                }

                let runtimeOptions: DistortionOptions = this.mergeOptions(options),
                    pixelMapper: ReversePixelMapperInterface;

                if (typeof distortion === 'string') {
                    pixelMapper = this.resolvePixelMapper(distortion, args, imageAdapter);
                } else {
                    pixelMapper = distortion;
                }

                this.setupImageAdapterOptions(imageAdapter, runtimeOptions);

                return new DistortionProcessor(
                    imageAdapter,
                    pixelMapper,
                    this.resolveResampler(imageAdapter, pixelMapper, runtimeOptions),
                    this.resolveViewportOption(runtimeOptions.viewport),
                    runtimeOptions.outputScaling,
                    runtimeOptions.asyncTimeout
                )
                    .process();
            });

    }

    /**
     * Resolves image adapter as promise.
     *
     * @param image Image in one of supported forms.
     */
    protected resolveImageAdapter(image: object|ImageAdapterInterface|Promise<ImageAdapterInterface>): Promise<ImageAdapterInterface> {
        if ('then' in image) {
            return image;
        }

        if ('getPixelColor' in image) {
            return Promise.resolve(image);
        }

        return Promise.resolve(
            resolveImageAdapter(image)
        );
    }

    /**
     * Resolves pixel mapper instance.
     *
     * @param distortion Registered distortion name.
     * @param args Distortion arguments.
     * @param image Image being distorted.
     */
    protected resolvePixelMapper(
        distortion: string|Distortion,
        args: number[],
        image: ImageAdapterInterface
    ): ReversePixelMapperInterface {
        return getDistortionFactory(distortion)(args, image);
    }

    /**
     * Merges provided options with instance default options.
     *
     * @param options Distortion options.
     * @returns Merged distortion options.
     */
    protected mergeOptions(options: Partial<DistortionOptions> = {}): DistortionOptions {
        return mergeOptions(options, this.defaultOptions);
    }

    /**
     * Resolves resampler object.
     *
     * @param image Image being distorted.
     * @param distortion Distortion object (reverse pixel mapper).
     * @param options Distortion options.
     */
    protected resolveResampler(
        image: ImageAdapterInterface,
        distortion: ReversePixelMapperInterface,
        options: DistortionOptions
    ): ResamplerInterface {
        if (options.resampler === 'ewa' || options.resampler === true || options.resampler === undefined) {
            return new EllipticalWeightedAverage(
                image,
                distortion,
                this.resolveFilter(options.filter),
                options.matteColor
            );
        } else {
            return new Point(image, distortion, options.matteColor);
        }
    }

    /**
     * Resolves resample filter for resampler.
     *
     * @param filter Filter option value.
     */
    protected resolveFilter(filter: string|FilterName|FilterInterface|FilterPreset): FilterInterface {
        if (typeof filter === 'string') {
            return createFilterByPresetName(filter);
        } else if ('filterFunctionFactory' in filter) {
            return createFilterUsingPreset(filter);
        } else {
            return filter;
        }
    }

    /**
     * Sets image adapter's options from given distortion options.
     *
     * @param image Image adapter.
     * @param options Distortion options.
     */
    protected setupImageAdapterOptions(image: ImageAdapterInterface, options: DistortionOptions): ImageAdapterInterface {
        if (options.imageViewportOffset !== null) {
            image.getViewport().offset(...options.imageViewportOffset);
        }

        if (options.imageBackgroundColor !== null) {
            image.setBackgroundColor(options.imageBackgroundColor);
        }

        if (options.imageVirtualPixelMethod !== null) {
            image.setVirtualPixelMethod(options.imageVirtualPixelMethod);
        }

        if (options.imageInterpolationMethod !== null) {
            image.setInterpolationMethod(options.imageInterpolationMethod);
        }

        return image;
    }

    /**
     * Resolves viewport setting for distortion processor from distortion option value.
     *
     * @param viewport {@link DistortionOptions.viewport} value.
     */
    protected resolveViewportOption(
        viewport: Viewport|'bestFit'|true|null|{x1: number, y1: number, x2: number, y2: number}
    ): Viewport|'bestFit'|true|null {
        if (typeof viewport === 'object' && viewport !== null && !(viewport instanceof Viewport)) {
            return new Viewport(
                viewport.x1,
                viewport.y1,
                viewport.x2,
                viewport.y2
            );
        }

        return viewport as Viewport|'bestFit'|true|null;
    }
}