import { ImageAdapter } from "../image/ImageAdapter";
import { Viewport } from "../image/Viewport";
import { ReversePixelMapper } from "./ReversePixelMapper";
import { ColorResampler } from "../resampler/ColorResampler";
import { DistortionResult } from "../types/DistortionResult";
/**
 * Distortion processor class. Uses reverse pixel mapping to process distortions.
 *
 * @category Reverse Pixel Mapper
 */
export declare class DistortionProcessor<ConcreteAdapter extends ImageAdapter<ConcreteAdapter>> {
    /**
     * Image being distorted.
     */
    private image;
    /**
     * Pixel mapper used for distortion.
     */
    private readonly pixelMapper;
    /**
     * Color resampler.
     */
    private readonly resampler;
    /**
     * Flag if best-fit viewport should be used.
     */
    private readonly bestFit;
    /**
     * Output scaling factor for super-sampling purpose.
     */
    private readonly outputScaling;
    /**
     * Time in milliseconds before further pixel processing will be delayed.
     */
    private readonly asyncTimeout;
    /**
     * When set to true, viewport offset will be reset to (0, 0) after distortion.
     * When set to [number, number], corresponding offset will be set to distorted image viewport.
     */
    private readonly repage;
    /**
     * Specified distorted image viewport. If set to null and bestFit is false, original image viewport will be used.
     */
    private readonly viewport;
    /**
     * Used to store start x coordinate for async processing loop.
     */
    private startX;
    /**
     * Used to store end x coordinate for async processing loop.
     */
    private endX;
    /**
     * Used to store end y coordinate for async processing loop.
     */
    private endY;
    /**
     * Used to store current x coordinate for async processing loop.
     */
    private currentX;
    /**
     * Used to store current y coordinate for async processing loop.
     */
    private currentY;
    /**
     * Stores destination image between async loop iterations.
     */
    private destinationImage;
    /**
     * Stores Promises' resolve() callback which will be called after async loop will be finished.
     */
    private resolve;
    /**
     * @constructor
     * @param image Image being distorted.
     * @param pixelMapper Pixel mapper used for distortion.
     * @param resampler Color resampler.
     * @param viewport Viewport setting. Can be specific {@link Viewport} instance, 'bestFit' string constant or boolean
     * true for calculation of best-fit viewport. When set to null, original image viewport (cloned) will be used.
     * @param [outputScaling=1] Output scaling factor for super-sampling.
     * @param [asyncTimeout=50] Time in milliseconds before further pixel processing will be delayed.
     * @param [repage=false] Repaging parameter: boolean true will reset distorted image's viewport offset to (0, 0). Tuple
     * of [x, y] will set distorted image's viewport offset to (x, y). Boolean false means that distortion offset will be kept.
     */
    constructor(image: ImageAdapter<ConcreteAdapter>, pixelMapper: ReversePixelMapper, resampler: ColorResampler, viewport: Viewport | 'bestFit' | true | null, outputScaling?: number, asyncTimeout?: number, repage?: boolean | [number, number]);
    /**
     * Processes image distortion.
     *
     * @returns Promise resolving {@link DistortionResult} object.
     */
    process(): Promise<DistortionResult<ConcreteAdapter>>;
    /**
     * Initializes and actually starts distortion process.
     *
     * @returns Promise resolving distorted image.
     */
    private init;
    /**
     * Processes image distortion asynchronously.
     */
    private processDistortion;
    /**
     * Scales down oversized image to achieve super-sampling effect.
     *
     * @param image Oversized distorted image.
     * @returns Promise resolving downscaled image.
     */
    private scaleSupersampled;
    /**
     * Returns viewport for destination image based on provided settings.
     *
     * @returns Viewport for destination image.
     */
    private getDestinationViewport;
}
