import { ImageAdapterFactory } from "./ImageAdapterFactory";
import { ImageAdapter } from "./ImageAdapter";
/**
 * Binds image adapter factory to corresponding resource constructor.
 *
 * @param constructor Image resource constructor (e.g. HTMLImageElement, HTMLCanvasElement, OffscreenCanvas...)
 * @param factory Image adapter factory.
 *
 * @category Image Adapter
 */
export declare function bindImageAdapterFactory<ConcreteAdapter extends ImageAdapter<ConcreteAdapter> = ImageAdapter<any>>(constructor: Function, factory: ImageAdapterFactory<ConcreteAdapter>): void;
/**
 * Unbinds given image adapter factory from given resource constructor.
 *
 * @param constructor Image resource constructor.
 *
 * @category Image Adapter
 */
export declare function unbindImageAdapterFactory(constructor: Function): void;
/**
 * Resolves {@link ImageAdapter} instance for given resource object if it's constructor has corresponding
 * factory binding.
 * @param resource Image resource object (e.g. HTMLImageElement, HTMLCanvasElement or any other instance of previously
 * bound class).
 * @throws {@link NotFound}
 *
 * @category Image Adapter
 */
export declare function resolveImageAdapterForResource<ConcreteAdapter extends ImageAdapter<ConcreteAdapter> = ImageAdapter<any>>(resource: object): ImageAdapter<ConcreteAdapter> | Promise<ImageAdapter<ConcreteAdapter>>;
