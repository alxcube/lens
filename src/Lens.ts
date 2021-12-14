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
 *
 * @param {Partial<DistortionOptions>} options
 * @param {DistortionOptions} defaultOptions
 * @returns {DistortionOptions}
 */
function mergeOptions(options: Partial<DistortionOptions>, defaultOptions: DistortionOptions): DistortionOptions {
    return Object.assign({}, defaultOptions, options);
}

export default class Lens {
    public defaultOptions: DistortionOptions;

    constructor(options: Partial<DistortionOptions> = {}) {
        this.defaultOptions = mergeOptions(options, defaultOptions);
    }

    public distort(
        image: object|ImageAdapterInterface|Promise<ImageAdapterInterface>,
        distortion: Distortion|string,
        args?: number[],
        options?: Partial<DistortionOptions>
    ): Promise<DistortionResult>;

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

                let runtimeOptions: DistortionOptions, pixelMapper: ReversePixelMapperInterface;

                if (typeof distortion === 'string') {
                    runtimeOptions = this.mergeOptions(options);
                    pixelMapper = this.resolvePixelMapper(distortion, args, imageAdapter);
                } else {
                    runtimeOptions = this.mergeOptions(options);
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
     *
     * @param {object|ImageAdapterInterface|Promise<ImageAdapterInterface>} image
     * @returns {Promise<ImageAdapterInterface>}
     * @protected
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
     * @param {string|Distortion} distortion
     * @param {number[]} args
     * @param {ImageAdapterInterface} image
     * @protected
     */
    protected resolvePixelMapper(
        distortion: string|Distortion,
        args: number[],
        image: ImageAdapterInterface
    ): ReversePixelMapperInterface {
        return getDistortionFactory(distortion)(args, image);
    }

    /**
     *
     * @param {Partial<DistortionOptions>} options
     * @returns {DistortionOptions}
     * @protected
     */
    protected mergeOptions(options: Partial<DistortionOptions> = {}): DistortionOptions {
        return mergeOptions(options, this.defaultOptions);
    }

    /**
     *
     * @param {ImageAdapterInterface} image
     * @param {ReversePixelMapperInterface} distortion
     * @param {DistortionOptions} options
     * @return {ResamplerInterface}
     * @protected
     */
    protected resolveResampler(
        image: ImageAdapterInterface,
        distortion: ReversePixelMapperInterface,
        options: DistortionOptions
    ): ResamplerInterface {
        if (options.resampler === 'ewa' || options.resampler === true) {
            return new EllipticalWeightedAverage(
                image,
                distortion,
                this.resolveFilter(options.filter),
                options.matteColor
            );
        } else if (options.resampler === 'point' || options.resampler === false) {
            return new Point(image, distortion, options.matteColor);
        } else {
            return options.resampler;
        }
    }

    /**
     *
     * @param {string|FilterName|FilterInterface|FilterPreset} filter
     * @return {FilterInterface}
     * @protected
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
     *
     * @param {ImageAdapterInterface} image
     * @param {DistortionOptions} options
     * @return {ImageAdapterInterface}
     * @protected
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

