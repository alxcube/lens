/**
 * Internal storage for bindings constructors to image adapter factories.
 * @module
 * @internal
 */
import type { ImageAdapterFactory } from "./ImageAdapterFactory";
import type ImageAdapter from "./ImageAdapter";
/**
 * Binds constructor to corresponding image adapter factory.
 *
 * @param constructor Image resource constructor (e.g. HTMLImageElement, HTMLCanvasElement, OffscreenCanvas...)
 * @param factory Image adapter factory.
 */
export declare function bind<ConcreteAdapter extends ImageAdapter<ConcreteAdapter> = ImageAdapter<any>>(constructor: Function, factory: ImageAdapterFactory<ConcreteAdapter>): void;
/**
 * Unbinds given constructor's image adapter factory.
 * @param constructor Image resource constructor.
 */
export declare function unbind(constructor: Function): void;
/**
 * Resolves {@link ImageAdapter} instance for given resource object if it's constructor has corresponding
 * factory binding.
 * @param resource Image resource object (e.g. HTMLImageElement, HTMLCanvasElement or any other instance of previously
 * bound class).
 * @throws {@link LensException}
 */
export declare function resolve<ConcreteAdapter extends ImageAdapter<ConcreteAdapter> = ImageAdapter<any>>(resource: object): ImageAdapter<ConcreteAdapter> | Promise<ImageAdapter<ConcreteAdapter>>;
