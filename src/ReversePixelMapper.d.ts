import type ImageAdapterInterface from "./image/ImageAdapterInterface";
import type DistortionInterface from "./distortion/DistortionInterface";
import type ResamplerInterface from "./resampler/ResamplerInterface";
import Viewport from "./image/Viewport";
import type { DistortionResult } from "./types/DistortionResult";
/**
 * Reverse pixel mapping class
 */
export default class ReversePixelMapper {
    private image;
    private readonly distortion;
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
     * @param {DistortionInterface} distortion
     * @param {ResamplerInterface} resampler
     * @param {Viewport|'bestFit'} viewport
     * @param {number} [outputScaling=1]
     * @param {number} [asyncTimeout=50]
     * @param {boolean|[number, number]} [repage=false]
     */
    constructor(image: ImageAdapterInterface, distortion: DistortionInterface, resampler: ResamplerInterface, viewport: Viewport | 'bestFit' | true | null, outputScaling?: number, asyncTimeout?: number, repage?: boolean | [number, number]);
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
