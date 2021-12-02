import type ReversePixelMapperInterface from "../distortion/ReversePixelMapperInterface";
import type ImageAdapterInterface from "../image/ImageAdapterInterface";
export declare type DistortionFactory = (args: number[], image?: ImageAdapterInterface) => ReversePixelMapperInterface;
