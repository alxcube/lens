import type ImageAdapterInterface from "../image/ImageAdapterInterface";
import type ReversePixelMapperInterface from "./ReversePixelMapperInterface";
import type ResamplerInterface from "../resampler/ResamplerInterface";
import Viewport from "../image/Viewport";
import type {DistortionResult} from "../types/DistortionResult";

/**
 * Reverse pixel mapping class
 */
export default class DistortionProcessor {
    private image: ImageAdapterInterface;
    private readonly pixelMapper: ReversePixelMapperInterface;
    private readonly resampler: ResamplerInterface;
    private readonly bestFit: boolean;
    private readonly outputScaling: number;
    private readonly asyncTimeout: number;
    private readonly repage: boolean|[number, number];
    private readonly viewport: Viewport|null;
    private startX: number;
    private endX: number;
    private endY: number;
    private currentX: number;
    private currentY: number;
    private destinationImage: ImageAdapterInterface;
    private resolve: Function;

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
    constructor(
        image: ImageAdapterInterface,
        pixelMapper: ReversePixelMapperInterface,
        resampler: ResamplerInterface,
        viewport: Viewport|'bestFit'|true|null,
        outputScaling: number = 1,
        asyncTimeout: number = 50,
        repage: boolean|[number, number] = false
    ) {
        this.image = image;
        this.pixelMapper = pixelMapper;
        this.resampler = resampler;
        this.bestFit = viewport === 'bestFit' || viewport === true || this.pixelMapper.forceBestFit;
        this.outputScaling = outputScaling;
        this.asyncTimeout = asyncTimeout;
        this.repage = repage;
        this.viewport = viewport instanceof Viewport ? viewport : null;
    }

    /**
     * @returns {Promise<DistortionResult>}
     */
    public process(): Promise<DistortionResult> {
        const startTimestamp = Date.now();
        return this.init()
            .then(image => this.scaleSupersampled(image))
            .then(image => {
                if (this.repage === true) {
                    image.getViewport().reset();
                } else if (Array.isArray(this.repage)) {
                    image.getViewport().offset(...this.repage);
                }

                return image;
            })
            .then(image => {
                const endTimestamp = Date.now();
                const duration = endTimestamp - startTimestamp;
                const distortion = this.pixelMapper;

                return {
                    image,
                    distortion,
                    startTimestamp,
                    endTimestamp,
                    duration
                }
            });
    }

    /**
     * @returns {Promise<ImageAdapterInterface>}
     * @private
     */
    private init(): Promise<ImageAdapterInterface> {
        this.resampler.setScaling(1 / this.outputScaling);
        const vp = this.getDestinationViewport();
        this.startX = Math.floor(vp.x1);
        this.endX = Math.floor(vp.x2);
        this.endY = Math.floor(vp.y2);
        this.currentX = this.startX;
        this.currentY = Math.floor(vp.y1);

        return this.image.getBlank(vp)
            .then(destinationImage => {
                this.destinationImage = destinationImage;

                return new Promise(resolve => {
                    this.resolve = resolve;
                    this.processDistortion();
                });
            });
    }

    /**
     *
     * @private
     */
    private processDistortion(): void {
        const resampler = this.resampler;
        const destinationImage = this.destinationImage;
        const asyncTimeout = this.asyncTimeout;
        const startX = this.startX;
        const endX = this.endX;
        const endY = this.endY;
        let x = this.currentX;
        let y = this.currentY;
        const startTime = Date.now();

        while (y <= endY) {
            while (x <= endX) {
                destinationImage.setPixelColor(
                    x,
                    y,
                    resampler.getResampledColor(x + 0.5, y + 0.5)
                );
                x++;

                if (Date.now() - startTime >= asyncTimeout) {
                    this.currentX = x;
                    this.currentY = y;
                    setTimeout(this.processDistortion.bind(this), 0);
                    return;
                }
            }

            y++;
            x = startX;
        }

        this.resolve(destinationImage);
    }

    /**
     *
     * @param {ImageAdapterInterface} image
     * @returns {Promise<ImageAdapterInterface>}
     * @private
     */
    private scaleSupersampled(image: ImageAdapterInterface): Promise<ImageAdapterInterface> {
        if (this.outputScaling !== 1) {
            return image.scale(1 / this.outputScaling);
        }

        return Promise.resolve(image);
    }

    /**
     * @returns {Viewport}
     * @private
     */
    private getDestinationViewport(): Viewport {
        let viewport: Viewport;

        if (this.viewport) {
            viewport = this.viewport.clone();
        } else if (this.bestFit && 'getBestFitViewport' in this.pixelMapper) {
            viewport = this.pixelMapper.getBestFitViewport(this.image.getViewport());
        } else {
            viewport = this.image.getViewport().clone();
        }

        viewport.scale(this.outputScaling);

        return viewport;
    }
}