/**
 * Internal storage for bindings constructors to image adapter factories.
 * @module
 * @internal
 */

import type {ImageAdapterFactory} from "./ImageAdapterFactory";
import type ImageAdapterInterface from "./ImageAdapterInterface";
import LensException from "../exception/LensException";

/**
 * Bindings map.
 */
const bindings: Map<Function, ImageAdapterFactory> = new Map();

/**
 * Binds constructor to corresponding image adapter factory.
 *
 * @param constructor Image resource constructor (e.g. HTMLImageElement, HTMLCanvasElement, OffscreenCanvas...)
 * @param factory Image adapter factory.
 */
export function bind(constructor: Function, factory: ImageAdapterFactory): void {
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
 * Resolves {@link ImageAdapterInterface} instance for given resource object if it's constructor has corresponding
 * factory binding.
 * @param resource Image resource object (e.g. HTMLImageElement, HTMLCanvasElement or any other instance of previously
 * bound class).
 * @throws {@link LensException}
 */
export function resolve(resource: object): ImageAdapterInterface|Promise<ImageAdapterInterface> {
    if (bindings.has(resource.constructor)) {
        const binding = bindings.get(resource.constructor);

        if (binding) {
            return binding(resource);
        }
    }

    // Assume that resource may be subclass of constructor
    let foundFactory: ImageAdapterFactory|null = null;
    bindings.forEach((factory: ImageAdapterFactory, constructor: Function) => {
        if (resource instanceof constructor) {
            foundFactory = factory;
        }
    });

    if (foundFactory !== null) {
        return (foundFactory as ImageAdapterFactory)(resource);
    }

    throw new LensException(`Couldn't find image adapter factory for given resource.`);
}