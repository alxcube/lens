/**
 * Resample filter presets registry.
 * @module
 * @internal
 */
import DefaultResampleFilter from "./DefaultResampleFilter";
import type { FilterPreset } from "../types/FilterPreset";
/**
 * Creates resample filter using preset object.
 *
 * @param preset
 * @param {(...args: any[]) => FilterFunction} preset.filterFunctionFactory Filter function factory.
 * @param {any[]} preset.filterFunctionFactoryArgs Filter function factory arguments array.
 * @param {(...args: any[]) => FilterFunction} preset.windowFunctionFactory Windowing function factory.
 * @param {any[]} preset.windowFunctionFactoryArgs Windowing function factory arguments array.
 * @param {number} preset.support Filter support value.
 * @param {number} preset.scale Filter scale value.
 * @param {number} preset.blur Filter blur value.
 * @param {number} [preset.windowSupport] Filter window support value.
 * @returns Resample filter.
 */
export declare function createFilterUsingPreset({ filterFunctionFactory, filterFunctionFactoryArgs, windowFunctionFactory, windowFunctionFactoryArgs, support, scale, blur, windowSupport }: FilterPreset): DefaultResampleFilter;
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
/**
 * Creates resample filter using given preset name.
 *
 * @param name Preset name.
 * @returns Resample filter object.
 */
export declare function createFilterByPresetName(name: string): DefaultResampleFilter;
