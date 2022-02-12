import { DefaultResampleFilter } from "./DefaultResampleFilter";
import { FilterPreset } from "./FilterPreset";
/**
 * Checks if given name is reserved for inbuilt filter presets.
 *
 * @param name
 */
export declare function isReservedFilterPresetName(name: string): boolean;
/**
 * Checks if filter preset under given name is registered.
 *
 * @param name Preset name.
 */
export declare function isRegisteredFilterPresetName(name: string): boolean;
/**
 * Registers filter preset under given name.
 *
 * @param name Filter preset name.
 * @param preset Filter preset object.
 * @param [replace=false] Replace existing preset under given name if any.
 * @throws {@link InvalidArgument} When trying to register preset under name which is either reserved for inbuilt
 * filter presets, or already registered and not forced to be replaced.
 */
export declare function registerFilterPreset(name: string, preset: FilterPreset, replace?: boolean): void;
/**
 * Unregisters filter preset under given name.
 *
 * @param name Preset name.
 * @throws {@link InvalidArgument} When trying to unregister preset under reserved name.
 */
export declare function unregisterFilterPreset(name: string): void;
/**
 * Returns filter preset, registered under given name.
 *
 * @param name Filter preset name.
 * @throws {@link InvalidArgument} When preset under given name can't be found.
 */
export declare function getFilterPreset(name: string): FilterPreset;
/**
 * Creates resample filter using filter preset.
 *
 * @param preset Filter preset.
 * @param [blur=1] X-scale (blur-sharpen).
 * @param [windowSupport=null] Window support, usually equal to support (expert only).
 * @throws {@link InvalidArgument}
 */
export declare function createResampleFilterUsingPreset(preset: FilterPreset, blur?: number, windowSupport?: number | null): DefaultResampleFilter;
/**
 * Creates resample filter using filter preset name.
 *
 * @param presetName Name of filter preset.
 * @param [blur=1] X-scale (blur-sharpen).
 * @param [windowSupport=null] Window support, usually equal to support (expert only).
 * @throws {@link InvalidArgument}
 */
export declare function createResampleFilterByPresetName(presetName: string, blur?: number, windowSupport?: number | null): DefaultResampleFilter;
