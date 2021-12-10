import type {ImageAdapterFactory} from "./ImageAdapterFactory";
import type ImageAdapterInterface from "./ImageAdapterInterface";
import LensException from "../exception/LensException";

const bindings: Map<Function, ImageAdapterFactory> = new Map();

/**
 *
 * @param {Function} constructor
 * @param {ImageAdapterFactory} factory
 */
export function bind(constructor: Function, factory: ImageAdapterFactory): void {
    bindings.set(constructor, factory);
}

/**
 *
 * @param {Function} constructor
 */
export function unbind(constructor: Function): void {
    if (bindings.has(constructor)) {
        bindings.delete(constructor);
    }
}

/**
 * @param {object} resource
 * @throws {LensException}
 */
export function resolve(resource: object): ImageAdapterInterface|Promise<ImageAdapterInterface> {
    if (bindings.has(resource.constructor)) {
        return bindings.get(resource.constructor)(resource);
    }

    // Assume that resource may be subclass of constructor
    let foundFactory: ImageAdapterFactory = null;
    bindings.forEach((factory: ImageAdapterFactory, constructor: Function) => {
        if (resource instanceof constructor) {
            foundFactory = factory;
        }
    });

    if (foundFactory !== null) {
        return foundFactory(resource);
    }

    throw new LensException(`Couldn't find image adapter factory for given resource`);
}