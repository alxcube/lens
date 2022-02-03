/**
 * Internal storage for bindings constructors to image adapter factories.
 * @module
 * @internal
 */

import type {ImageAdapterFactory} from "./ImageAdapterFactory";
import type ImageAdapter from "./ImageAdapter";
import LensException from "../exception/LensException";

/**
 * Bindings map.
 */
const bindings: Map<Function, ImageAdapterFactory<any>> = new Map();

/**
 * Binds constructor to corresponding image adapter factory.
 *
 * @param constructor Image resource constructor (e.g. HTMLImageElement, HTMLCanvasElement, OffscreenCanvas...)
 * @param factory Image adapter factory.
 */
export function bind<ConcreteAdapter extends ImageAdapter<ConcreteAdapter> = ImageAdapter<any>>(
    constructor: Function,
    factory: ImageAdapterFactory<ConcreteAdapter>
): void {
    bindings.set(constructor, factory);
}

/**
 * Unbinds given constructor's image adapter factory.
 * @param constructor Image resource constructor.
 */
export function unbind(constructor: Function): void {
    if (bindings.has(constructor)) {
        bindings.delete(constructor);
    }
}

/**
 * Resolves {@link ImageAdapter} instance for given resource object if it's constructor has corresponding
 * factory binding.
 * @param resource Image resource object (e.g. HTMLImageElement, HTMLCanvasElement or any other instance of previously
 * bound class).
 * @throws {@link LensException}
 */
export function resolve<ConcreteAdapter extends ImageAdapter<ConcreteAdapter> = ImageAdapter<any>>(
    resource: object
): ImageAdapter<ConcreteAdapter>|Promise<ImageAdapter<ConcreteAdapter>> {
    if (bindings.has(resource.constructor)) {
        const binding = bindings.get(resource.constructor);

        if (binding) {
            return binding(resource);
        }
    }

    // Assume that resource may be subclass of constructor
    let foundFactory: ImageAdapterFactory<ConcreteAdapter>|null = null;
    bindings.forEach((factory: ImageAdapterFactory<ConcreteAdapter>, constructor: Function) => {
        if (resource instanceof constructor) {
            foundFactory = factory;
        }
    });

    if (foundFactory !== null) {
        return (foundFactory as ImageAdapterFactory<ConcreteAdapter>)(resource);
    }

    throw new LensException(`Couldn't find image adapter factory for given resource.`);
}