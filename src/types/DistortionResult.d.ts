import type ImageAdapter from "../image/ImageAdapter";
import type ReversePixelMapper from "../distortion/ReversePixelMapper";
/**
 * Distortion result object.
 */
export declare type DistortionResult<ConcreteAdapter extends ImageAdapter<ConcreteAdapter, ResourceType>, ResourceType = any> = {
    /**
     * Distorted image.
     */
    image: ConcreteAdapter;
    /**
     * Pixel mapper object.
     */
    distortion: ReversePixelMapper;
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
