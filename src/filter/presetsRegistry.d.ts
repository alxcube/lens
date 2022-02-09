import type { FilterPreset } from "./FilterPreset";
/**
 * Checks if given name is reserved for inbuilt filter presets.
 *
 * @param name
 */
export declare function isReservedName(name: string): boolean;
/**
 * Checks if filter preset under given name is registered.
 *
 * @param name Preset name.
 */
export declare function isRegisteredName(name: string): boolean;
/**
 * Registers filter preset under given name.
 *
 * @param name Filter preset name.
 * @param preset Filter preset object.
 * @param [replace=false] Replace existing preset under given name if any.
 * @throws {@link InvalidArgument} When trying to register preset under name which is either reserved for inbuilt
 * filter presets, or already registered and not forced to be replaced.
 */
export declare function register(name: string, preset: FilterPreset, replace?: boolean): void;
/**
 * Unregisters filter preset under given name.
 *
 * @param name Preset name.
 * @throws {@link InvalidArgument} When trying to unregister preset under reserved name.
 */
export declare function unregister(name: string): void;
/**
 * Returns filter preset, registered under given name.
 *
 * @param name Filter preset name.
 * @throws {@link InvalidArgument} When preset under given name can't be found.
 */
export declare function get(name: string): FilterPreset;
