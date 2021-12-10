import ImageAdapterInterface from "./ImageAdapterInterface";

export type ImageAdapterFactory = (resource: any) => ImageAdapterInterface|Promise<ImageAdapterInterface>;