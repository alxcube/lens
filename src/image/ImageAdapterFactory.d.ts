import ImageAdapterInterface from "./ImageAdapterInterface";
/**
 * Image adapter factory. Receives image resource as its only argument and should return corresponding image adapter
 * or promise resolving such adapter.
 */
export declare type ImageAdapterFactory = (resource: any) => ImageAdapterInterface | Promise<ImageAdapterInterface>;
