import type ReversePixelMapperInterface from "../distortion/ReversePixelMapperInterface";
import type ImageAdapterInterface from "../image/ImageAdapterInterface";
/**
 * Distortion factory function. Accepts array of distortion arguments and {@link ImageAdapterInterface} as its arguments
 * and should return {@link ReversePixelMapperInterface}.
 */
export declare type DistortionFactory = (args: number[], image?: ImageAdapterInterface) => ReversePixelMapperInterface;
