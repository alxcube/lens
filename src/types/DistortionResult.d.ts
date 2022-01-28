import type ImageAdapterInterface from "../image/ImageAdapterInterface";
import type ReversePixelMapperInterface from "../distortion/ReversePixelMapperInterface";
/**
 * Distortion result object.
 */
export declare type DistortionResult = {
    /**
     * Distorted image.
     */
    image: ImageAdapterInterface;
    /**
     * Pixel mapper object.
     */
    distortion: ReversePixelMapperInterface;
    /**
     * Distortion process start timestamp.
     */
    startTimestamp: number;
    /**
     * Distortion process end timestamp.
     */
    endTimestamp: number;
    /**
     * Distortion process duration in milliseconds.
     */
    duration: number;
    /**
     * Weight lookup table (for Elliptical Weighted Average resampler)
     */
    weightLookupTable?: number[];
};
