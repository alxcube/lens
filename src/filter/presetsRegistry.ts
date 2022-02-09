/**
 * Resample filter presets registry.
 * @module
 * @internal
 */
import InvalidArgument from "../exception/InvalidArgument";
import {FilterName} from "./FilterName";
import type {FilterPreset} from "./FilterPreset";
import {WeightingFunctionName} from "../weightingFunction/WeightingFunctionName";

/**
 * Filter presets registry.
 */
const registry: Map<string, FilterPreset> = new Map();

// Register inbuilt filter presets
registry.set(
    FilterName.ROBIDOUX,
    {
        filterFunctionFactory: WeightingFunctionName.CUBIC_BC,
        filterFunctionFactoryArgs: [0.37821575509399867, 0.31089212245300067], // [b, c]
        windowFunctionFactory: WeightingFunctionName.BOX,
        windowFunctionFactoryArgs: [],
        support: 2,
        scale: 1.1685777620836932
    });

registry.set(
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

registry.set(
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
 * Checks if given name is reserved for inbuilt filter presets.
 *
 * @param name
 */
export function isReservedName(name: string): boolean {
    return Object.values<string>(FilterName).includes(name);
}

/**
 * Checks if filter preset under given name is registered.
 *
 * @param name Preset name.
 */
export function isRegisteredName(name: string): boolean {
    return registry.has(name);
}

/**
 * Registers filter preset under given name.
 *
 * @param name Filter preset name.
 * @param preset Filter preset object.
 * @param [replace=false] Replace existing preset under given name if any.
 * @throws {@link InvalidArgument} When trying to register preset under name which is either reserved for inbuilt
 * filter presets, or already registered and not forced to be replaced.
 */
export function register(name: string, preset: FilterPreset, replace: boolean = false): void {
    if (isReservedName(name)) {
        throw new InvalidArgument(`Filter preset name '${name}' is reserved.`);
    }

    if (isRegisteredName(name) && !replace) {
        throw new InvalidArgument(
            `Filter preset name '${name}' is already registered. Choose another name or set 'replace' param to true.`
        );
    }

    registry.set(name, preset);
}

/**
 * Unregisters filter preset under given name.
 *
 * @param name Preset name.
 * @throws {@link InvalidArgument} When trying to unregister preset under reserved name.
 */
export function unregister(name: string): void {
    if (isReservedName(name)) {
        throw new InvalidArgument(`Can't unregister filter preset '${name}', because it's reserved.`);
    }

    if (isRegisteredName(name)) {
        registry.delete(name);
    }
}

/**
 * Returns filter preset, registered under given name.
 *
 * @param name Filter preset name.
 * @throws {@link InvalidArgument} When preset under given name can't be found.
 */
export function get(name: string): FilterPreset {
    if (isRegisteredName(name)) {
        const preset = registry.get(name);
        if (preset) {
            return preset;
        }
    }

    throw new InvalidArgument(`Filter preset '${name}' was not found.`);
}