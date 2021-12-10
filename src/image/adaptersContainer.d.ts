import type { ImageAdapterFactory } from "./ImageAdapterFactory";
import type ImageAdapterInterface from "./ImageAdapterInterface";
/**
 *
 * @param {Function} constructor
 * @param {ImageAdapterFactory} factory
 */
export declare function bind(constructor: Function, factory: ImageAdapterFactory): void;
/**
 *
 * @param {Function} constructor
 */
export declare function unbind(constructor: Function): void;
/**
 * @param {object} resource
 * @throws {LensException}
 */
export declare function resolve(resource: object): ImageAdapterInterface | Promise<ImageAdapterInterface>;
