import ImageAdapterInterface from "./ImageAdapterInterface";
export declare type ImageAdapterFactory = (resource: any) => ImageAdapterInterface | Promise<ImageAdapterInterface>;
