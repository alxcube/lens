import type DistortionInterface from "../distortion/DistortionInterface";
import type ImageAdapterInterface from "../image/ImageAdapterInterface";

export type DistortionFactory = (args: number[], image?: ImageAdapterInterface) => DistortionInterface;