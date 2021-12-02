import type ImageAdapterInterface from "./image/ImageAdapterInterface";
import Distortion from "./distortion/Distortion";
import type { DistortionOptions } from "./types/DistortionOptions";
import type { DistortionResult } from "./types/DistortionResult";
import type ReversePixelMapperInterface from "./distortion/ReversePixelMapperInterface";
import type ResamplerInterface from "./resampler/ResamplerInterface";
import { FilterName } from "./types/FilterName";
import type FilterInterface from "./filter/FilterInterface";
export default class Lens {
    defaultOptions: DistortionOptions;
    constructor(options?: Partial<DistortionOptions>);
    distort(image: object | ImageAdapterInterface, distortion: Distortion | string, args?: number[], options?: Partial<DistortionOptions>): Promise<DistortionResult>;
    distort(image: object | ImageAdapterInterface, distortion: ReversePixelMapperInterface, options?: Partial<DistortionOptions>): Promise<DistortionResult>;
    /**
     *
     * @param {object|ImageAdapterInterface} image
     * @returns {ImageAdapterInterface}
     * @protected
     */
    protected resolveImageAdapter(image: object | ImageAdapterInterface): ImageAdapterInterface;
    /**
     * @param {string|Distortion} distortion
     * @param {number[]} args
     * @param {ImageAdapterInterface} image
     * @protected
     */
    protected resolvePixelMapper(distortion: string | Distortion, args: number[], image: ImageAdapterInterface): ReversePixelMapperInterface;
    /**
     *
     * @param {Partial<DistortionOptions>} options
     * @returns {DistortionOptions}
     * @protected
     */
    protected mergeOptions(options?: Partial<DistortionOptions>): DistortionOptions;
    /**
     *
     * @param {ImageAdapterInterface} image
     * @param {ReversePixelMapperInterface} distortion
     * @param {DistortionOptions} options
     * @return {ResamplerInterface}
     * @protected
     */
    protected resolveResampler(image: ImageAdapterInterface, distortion: ReversePixelMapperInterface, options: DistortionOptions): ResamplerInterface;
    /**
     *
     * @param {string|FilterName|FilterInterface} filter
     * @return {FilterInterface}
     * @protected
     */
    protected resolveFilter(filter: string | FilterName | FilterInterface): FilterInterface;
    /**
     *
     * @param {ImageAdapterInterface} image
     * @param {DistortionOptions} options
     * @return {ImageAdapterInterface}
     * @protected
     */
    protected setupImageAdapterOptions(image: ImageAdapterInterface, options: DistortionOptions): ImageAdapterInterface;
}
