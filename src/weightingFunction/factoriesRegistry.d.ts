/**
 * Weighting function factories registry.
 * @module
 * @internal
 */
import { WeightingFunction } from "./WeightingFunction";
/**
 * Checks if given name is reserved for inbuilt weighting function factories.
 *
 * @param name Weighting function factory name.
 */
export declare function isReservedName(name: string): boolean;
/**
 * Checks weighting function factory with given name is registered.
 *
 * @param name Weighting function factory name.
 */
export declare function isRegisteredName(name: string): boolean;
/**
 * Registers weighting function factory under given name.
 *
 * @param name Weighting function factory name.
 * @param factory Weighting function factory.
 * @param [replace=false] Replace existing factory if any.
 * @throws {@link InvalidArgument} When trying to register factory under name which is either reserved for inbuilt
 * weighting function factories, or already registered and not forced to be replaced.
 */
export declare function register(name: string, factory: (...args: any[]) => WeightingFunction, replace?: boolean): void;
/**
 * Unregisters weighting function factory under given name.
 *
 * @param name Weighting function factory name.
 * @throws {@link InvalidArgument} When trying to unregister factory under reserved name.
 */
export declare function unregister(name: string): void;
/**
 * Returns weighting function factory, registered under given name.
 *
 * @param name Weighting function factory name.
 * @throws {@link InvalidArgument} When factory under given name can't be found.
 */
export declare function get(name: string): (...args: any[]) => WeightingFunction;
/**
 * Returns weighting function using its factory name and factory arguments array.
 *
 * @param name Weighting function factory name.
 * @param args Weighting function factory arguments.
 * @throws {@link InvalidArgument}
 */
export declare function resolveWeightingFunction(name: string, args: any[]): WeightingFunction;
