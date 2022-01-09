/**
 * Internal storage for bindings constructors to image adapter factories.
 * @module
 * @internal
 */
import type { ImageAdapterFactory } from "./ImageAdapterFactory";
import type ImageAdapterInterface from "./ImageAdapterInterface";
/**
 * Binds constructor to corresponding image adapter factory.
 *
 * @param constructor Image resource constructor (e.g. HTMLImageElement, HTMLCanvasElement, OffscreenCanvas...)
 * @param factory Image adapter factory.
 */
export declare function bind(constructor: Function, factory: ImageAdapterFactory): void;
/**
 * Unbinds given constructor's image adapter factory.
 * @param constructor Image resource constructor.
 */
export declare function unbind(constructor: Function): void;
/**
 * Resolves {@link ImageAdapterInterface} instance for given resource object if it's constructor has corresponding
 * factory binding.
 * @param resource Image resource object (e.g. HTMLImageElement, HTMLCanvasElement or any other instance of previously
 * bound class).
 * @throws {@link LensException}
 */
export declare function resolve(resource: object): ImageAdapterInterface | Promise<ImageAdapterInterface>;
