import {resolveFilterFunction} from "./filterFunctionsRegistry";
import Filter from "./Filter";
import InvalidArgument from "../exception/InvalidArgument";
import {FilterName} from "../types/FilterName";
import type {FilterPreset} from "../types/FilterPreset";
import {FilterFunctionName} from "./FilterFunctionName";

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
export function createFilterUsingPreset({
    filterFunctionFactory,
    filterFunctionFactoryArgs,
    windowFunctionFactory,
    windowFunctionFactoryArgs,
    support,
    scale,
    blur,
    windowSupport
} : FilterPreset) : Filter {
    return new Filter(
        resolveFilterFunction(filterFunctionFactory, filterFunctionFactoryArgs),
        resolveFilterFunction(windowFunctionFactory, windowFunctionFactoryArgs),
        support,
        scale,
        blur,
        windowSupport
    );
}

/**
 *
 * @param {string} name
 * @param {FilterPreset} preset
 * @param {boolean} [replace=false]
 */
export function registerPreset(name: string, preset: FilterPreset, replace: boolean = false): void {
    if (name.toUpperCase() in FilterName) {
        throw new InvalidArgument(`Name ${name} is reserved.`);
    }

    if (filterPresets.has(name) && !replace) {
        throw new InvalidArgument(`Name ${name} is already in use.`);
    }

    filterPresets.set(name, preset);
}

/**
 *
 * @param {string} name
 */
export function unregisterPreset(name: string): void {
    if (name.toUpperCase() in FilterName) {
        throw new InvalidArgument(`Unregistering inbuilt presets is denied.`);
    }

    if (filterPresets.has(name)) {
        filterPresets.delete(name);
    }
}

/**
 *
 * @param {string} name
 * @returns {boolean}
 */
export function hasPreset(name: string): boolean {
    return filterPresets.has(name);
}

/**
 *
 * @param {string} name
 * @returns {Filter}
 */
export function createFilterByPresetName(name: string): Filter {
    if (!hasPreset(name)) {
        throw new InvalidArgument(`No such preset: ${name}`);
    }

    return createFilterUsingPreset(
        filterPresets.get(name)
    );
}