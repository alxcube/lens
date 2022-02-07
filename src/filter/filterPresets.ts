/**
 * Resample filter presets registry.
 * @module
 * @internal
 */

import {resolveFilterFunction} from "./filterFunctionsRegistry";
import DefaultResampleFilter from "./DefaultResampleFilter";
import InvalidArgument from "../exception/InvalidArgument";
import {FilterName} from "./FilterName";
import type {FilterPreset} from "../types/FilterPreset";
import {FilterFunctionName} from "./FilterFunctionName";
import {LensException} from "../exception";

const filterPresets: Map<string, FilterPreset> = new Map();

filterPresets.set(
    FilterName.ROBIDOUX,
    {
        filterFunctionFactory: FilterFunctionName.Cubic_BC,
        filterFunctionFactoryArgs: [0.37821575509399867, 0.31089212245300067], // [b, c]
        windowFunctionFactory: FilterFunctionName.Box,
        windowFunctionFactoryArgs: [],
        support: 2,
        scale: 1.1685777620836932,
        blur: 1
    });

filterPresets.set(
        FilterName.ROBIDOUX_SHARP,
        {
            filterFunctionFactory: FilterFunctionName.Cubic_BC,
            filterFunctionFactoryArgs: [0.2620145123990142, 0.3689927438004929], // [b, c]
            windowFunctionFactory: FilterFunctionName.Box,
            windowFunctionFactoryArgs: [],
            support: 2,
            scale: 1.105822933719019,
            blur: 1
        }
    );

// TODO add more filter presets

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
export function createFilterUsingPreset({
    filterFunctionFactory,
    filterFunctionFactoryArgs,
    windowFunctionFactory,
    windowFunctionFactoryArgs,
    support,
    scale,
    blur,
    windowSupport
} : FilterPreset) : DefaultResampleFilter {
    return new DefaultResampleFilter(
        resolveFilterFunction(filterFunctionFactory, filterFunctionFactoryArgs),
        resolveFilterFunction(windowFunctionFactory, windowFunctionFactoryArgs),
        support,
        scale,
        blur,
        windowSupport
    );
}

/**
 * Checks if given string is reserved filter preset name.
 * @param name
 */
export function isReservedPresetName(name: string): boolean {
    return Object.values<string>(FilterName).includes(name);
}

/**
 * Registers filter preset under given name.
 *
 * @param name Preset name.
 * @param preset Preset object.
 * @param [replace=false] Replace existing preset under given name if any.
 */
export function registerPreset(name: string, preset: FilterPreset, replace: boolean = false): void {
    if (isReservedPresetName(name)) {
        throw new InvalidArgument(`Name ${name} is reserved.`);
    }

    if (filterPresets.has(name) && !replace) {
        throw new InvalidArgument(`Name ${name} is already in use.`);
    }

    filterPresets.set(name, preset);
}

/**
 * Removes filter preset from registry by name.
 *
 * @param name Preset name.
 */
export function unregisterPreset(name: string): void {
    if (isReservedPresetName(name)) {
        throw new InvalidArgument(`Unregistering inbuilt presets is denied.`);
    }

    if (filterPresets.has(name)) {
        filterPresets.delete(name);
    }
}

/**
 * Checks if filter preset under given name is registered.
 *
 * @param name Preset name.
 */
export function hasPreset(name: string): boolean {
    return filterPresets.has(name);
}

/**
 * Creates resample filter using given preset name.
 *
 * @param name Preset name.
 * @returns Resample filter object.
 */
export function createFilterByPresetName(name: string): DefaultResampleFilter {
    if (!hasPreset(name)) {
        throw new InvalidArgument(`No such preset: ${name}`);
    }

    const preset = filterPresets.get(name);

    if (preset) {
        return createFilterUsingPreset(preset);
    }

    throw new LensException('Preset is undefined');
}