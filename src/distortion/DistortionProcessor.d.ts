import type ImageAdapterInterface from "../image/ImageAdapterInterface";
import type ReversePixelMapperInterface from "./ReversePixelMapperInterface";
import type ResamplerInterface from "../resampler/ResamplerInterface";
import Viewport from "../image/Viewport";
import type { DistortionResult } from "../types/DistortionResult";
/**
 * Reverse pixel mapping class
 */
export default class DistortionProcessor {
    private image;
    private readonly pixelMapper;
    private readonly resampler;
    private readonly bestFit;
    private readonly outputScaling;
    private readonly asyncTimeout;
    private readonly repage;
    private readonly viewport;
    private startX;
    private endX;
    private endY;
    private currentX;
    private currentY;
    private destinationImage;
    private resolve;
    /**
     * @constructor
     * @param {ImageAdapterInterface} image
     * @param {ReversePixelMapperInterface} pixelMapper
     * @param {ResamplerInterface} resampler
     * @param {Viewport|'bestFit'|true|null} viewport
     * @param {number} [outputScaling=1]
     * @param {number} [asyncTimeout=50]
     * @param {boolean|[number, number]} [repage=false]
     */
    constructor(image: ImageAdapterInterface, pixelMapper: ReversePixelMapperInterface, resampler: ResamplerInterface, viewport: Viewport | 'bestFit' | true | null, outputScaling?: number, asyncTimeout?: number, repage?: boolean | [number, number]);
    /**
     * @returns {Promise<DistortionResult>}
     */
    process(): Promise<DistortionResult>;
    /**
     * @returns {Promise<ImageAdapterInterface>}
     * @private
     */
    private init;
    /**
     *
     * @private
     */
    private processDistortion;
    /**
     *
     * @param {ImageAdapterInterface} image
     * @returns {Promise<ImageAdapterInterface>}
     * @private
     */
    private scaleSupersampled;
    /**
     * @returns {Viewport}
     * @private
     */
    private getDestinationViewport;
}
