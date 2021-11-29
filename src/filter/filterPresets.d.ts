import Filter from "./Filter";
import type { FilterPreset } from "../types/FilterPreset";
/**
 *
 * @param {FilterPreset} preset
 * @param {(...args: any[]) => FilterFunction} preset.filterFunctionFactory
 * @param {any[]} preset.filterFunctionFactoryArgs
 * @param {(...args: any[]) => FilterFunction} preset.windowFunctionFactory
 * @param {any[]} preset.windowFunctionFactoryArgs
 * @param {number} preset.support
 * @param {number} preset.scale
 * @param {number} preset.blur
 * @param {number} [preset.windowSupport]
 */
export declare function createFilterUsingPreset({ filterFunctionFactory, filterFunctionFactoryArgs, windowFunctionFactory, windowFunctionFactoryArgs, support, scale, blur, windowSupport }: FilterPreset): Filter;
/**
 *
 * @param {string} name
 * @param {FilterPreset} preset
 * @param {boolean} [replace=false]
 */
export declare function registerPreset(name: string, preset: FilterPreset, replace?: boolean): void;
/**
 *
 * @param {string} name
 */
export declare function unregisterPreset(name: string): void;
/**
 *
 * @param {string} name
 * @returns {boolean}
 */
export declare function hasPreset(name: string): boolean;
/**
 *
 * @param {string} name
 * @returns {Filter}
 */
export declare function createFilterByPresetName(name: string): Filter;
