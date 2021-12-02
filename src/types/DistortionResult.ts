import type ImageAdapterInterface from "../image/ImageAdapterInterface";
import type ReversePixelMapperInterface from "../distortion/ReversePixelMapperInterface";

export type DistortionResult = {
    image: ImageAdapterInterface;
    distortion: ReversePixelMapperInterface;
    startTimestamp: number;
    endTimestamp: number;
    duration: number;
};