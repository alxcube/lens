import type ImageAdapterInterface from "../image/ImageAdapterInterface";
import type DistortionInterface from "../distortion/DistortionInterface";
export declare type DistortionResult = {
    image: ImageAdapterInterface;
    distortion: DistortionInterface;
    startTimestamp: number;
    endTimestamp: number;
    duration: number;
};
