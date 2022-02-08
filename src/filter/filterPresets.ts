/**
 * Resample filter presets registry.
 * @module
 * @internal
 */
import InvalidArgument from "../exception/InvalidArgument";
import {FilterName} from "./FilterName";
import type {FilterPreset} from "./FilterPreset";
import {WeightingFunctionName} from "../weightingFunction/WeightingFunctionName";

const filterPresets: Map<string, FilterPreset> = new Map();

filterPresets.set(
    FilterName.ROBIDOUX,
    {
        filterFunctionFactory: WeightingFunctionName.CUBIC_BC,
        filterFunctionFactoryArgs: [0.37821575509399867, 0.31089212245300067], // [b, c]
        windowFunctionFactory: WeightingFunctionName.BOX,
        windowFunctionFactoryArgs: [],
        support: 2,
        scale: 1.1685777620836932
    });

filterPresets.set(
        FilterName.ROBIDOUX_SHARP,
        {
            filterFunctionFactory: WeightingFunctionName.CUBIC_BC,
            filterFunctionFactoryArgs: [0.2620145123990142, 0.3689927438004929], // [b, c]
            windowFunctionFactory: WeightingFunctionName.BOX,
            windowFunctionFactoryArgs: [],
            support: 2,
            scale: 1.105822933719019
        }
    );

filterPresets.set(
    FilterName.BOX,
    {
        filterFunctionFactory: WeightingFunctionName.BOX,
        filterFunctionFactoryArgs: [],
        windowFunctionFactory: WeightingFunctionName.BOX,
        windowFunctionFactoryArgs: [],
        support: 0.5,
        scale: 0.5
    }
)

// TODO add more filter presets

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

export function getPreset(name: string): FilterPreset {
    if (hasPreset(name)) {
        const preset = filterPresets.get(name);
        if (preset) {
            return preset;
        }
    }

    throw new InvalidArgument(`Filter preset '${name}' was not found.`);
}