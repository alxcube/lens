/**
 * Weighting function factories registry.
 * @module
 * @internal
 */
import {WeightingFunction} from "./WeightingFunction";
import {WeightingFunctionName} from "./WeightingFunctionName";
import {InvalidArgument} from "../exception/index";
import {BoxFactory} from "./BoxFactory";
import {CubicBCFactory} from "./CubicBCFactory";

/**
 * Weighting function factories registry.
 */
const registry: Map<string, (...args: any[]) => WeightingFunction> = new Map();

// Register inbuilt weighting function factories
registry.set(WeightingFunctionName.BOX, BoxFactory);
registry.set(WeightingFunctionName.CUBIC_BC, CubicBCFactory);

/**
 * Checks if given name is reserved for inbuilt weighting function factories.
 *
 * @param name Weighting function factory name.
 */
export function isReservedName(name: string): boolean {
    return Object.values<string>(WeightingFunctionName).includes(name);
}

/**
 * Checks weighting function factory with given name is registered.
 *
 * @param name Weighting function factory name.
 */
export function isRegisteredName(name: string): boolean {
    return registry.has(name);
}

/**
 * Registers weighting function factory under given name.
 *
 * @param name Weighting function factory name.
 * @param factory Weighting function factory.
 * @param [replace=false] Replace existing factory if any.
 * @throws {@link InvalidArgument} When trying to register factory under name which is either reserved for inbuilt
 * weighting function factories, or already registered and not forced to be replaced.
 */
export function register(name: string, factory: (...args: any[]) => WeightingFunction, replace: boolean = false): void {
    if (isReservedName(name)) {
        throw new InvalidArgument(`Weighting function factory name '${name}' is reserved.`);
    }

    if (isRegisteredName(name) && !replace) {
        throw new InvalidArgument(
            `Weighting function factory name '${name}' is already registered. Choose another name or set 'replace' param to true`
        );
    }

    registry.set(name, factory);
}

/**
 * Unregisters weighting function factory under given name.
 *
 * @param name Weighting function factory name.
 * @throws {@link InvalidArgument} When trying to unregister factory under reserved name.
 */
export function unregister(name: string): void {
    if (isReservedName(name)) {
        throw new InvalidArgument(`Can't unregister weighting function factory '${name}', because it's reserved.`);
    }

    if (isRegisteredName(name)) {
        registry.delete(name);
    }
}

/**
 * Returns weighting function factory, registered under given name.
 *
 * @param name Weighting function factory name.
 * @throws {@link InvalidArgument} When factory under given name can't be found.
 */
export function get(name: string): (...args: any[]) => WeightingFunction {
    if (isRegisteredName(name)) {
        const factory = registry.get(name);
        if (factory !== undefined) {
            return factory;
        }
    }

    throw new InvalidArgument(`Weighting function factory '${name}' not found in registry.`);
}

/**
 * Returns weighting function using its factory name and factory arguments array.
 *
 * @param name Weighting function factory name.
 * @param args Weighting function factory arguments.
 * @throws {@link InvalidArgument}
 */
export function resolveWeightingFunction(name: string, args: any[]): WeightingFunction {
    return get(name).apply(null, args);
}