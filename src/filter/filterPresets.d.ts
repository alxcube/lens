import type { FilterPreset } from "./FilterPreset";
/**
 * Checks if given string is reserved filter preset name.
 * @param name
 */
export declare function isReservedPresetName(name: string): boolean;
/**
 * Registers filter preset under given name.
 *
 * @param name Preset name.
 * @param preset Preset object.
 * @param [replace=false] Replace existing preset under given name if any.
 */
export declare function registerPreset(name: string, preset: FilterPreset, replace?: boolean): void;
/**
 * Removes filter preset from registry by name.
 *
 * @param name Preset name.
 */
export declare function unregisterPreset(name: string): void;
/**
 * Checks if filter preset under given name is registered.
 *
 * @param name Preset name.
 */
export declare function hasPreset(name: string): boolean;
export declare function getPreset(name: string): FilterPreset;
