/**
 * Registry of reverse pixel mappers (distortions) factories.
 * @internal
 * @module
 */
import { DistortionFactory } from "./DistortionFactory";
/**
 * Checks if given name is reserved for inbuilt distortions.
 *
 * @param name
 */
export declare function isReservedName(name: string): boolean;
/**
 * Checks if distortion under given name is registered.
 *
 * @param name Distortion name.
 */
export declare function isRegisteredName(name: string): boolean;
/**
 * Registers reverse pixel mapper (distortion) factory under given name.
 *
 * @param name Distortion name.
 * @param factory Distortion factory.
 * @param [replace=false] Replace existing registered factory if true.
 * @throws {@link InvalidArgument} When trying to register distortion under name which is either reserved for inbuilt
 * distortions, or already registered and not forced to be replaced.
 */
export declare function register(name: string, factory: DistortionFactory, replace?: boolean): void;
/**
 * Unregisters distortion under given name.
 *
 * @param name Distortion name.
 * @throws {@link InvalidArgument} When trying to unregister distortion under reserved name.
 */
export declare function unregister(name: string): void;
/**
 * Returns distortion factory from registry by name.
 *
 * @param name Distortion name.
 * @returns Distortion factory.
 * @throws {@link InvalidArgument} When distortion under given name can't be found.
 */
export declare function get(name: string): DistortionFactory;
