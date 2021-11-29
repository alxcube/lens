import type DistortionInterface from "../distortion/DistortionInterface";
import type ImageAdapterInterface from "../image/ImageAdapterInterface";
export declare type DistortionFactory = (args: number[], image?: ImageAdapterInterface) => DistortionInterface;
