/**
 * Registry of reverse pixel mappers (distortions) factories.
 * @internal
 * @module
 */
import type { DistortionFactory } from "../types/DistortionFactory";
/**
 * Checks if given distortion name is resgistered.
 *
 * @param name Distortion name.
 */
export declare function isRegisteredName(name: string): boolean;
/**
 * Registers reverse pixel mapper (distortion) factory under given name.
 * @param name Distortion name.
 * @param factory Distortion factory.
 * @param [replace=false] Replace existing registered factory if true.
 */
export declare function registerDistortionFactory(name: string, factory: DistortionFactory, replace?: boolean): void;
/**
 * Removes distortion factory from registry by given name.
 *
 * @param name Distortion name.
 */
export declare function unregisterDistortionFactory(name: string): void;
/**
 * Returns registered distortion factory from registry by name.
 *
 * @param name Distortion name.
 * @returns Distortion factory.
 * @throws {@link LensException}
 */
export declare function getDistortionFactory(name: string): DistortionFactory;
