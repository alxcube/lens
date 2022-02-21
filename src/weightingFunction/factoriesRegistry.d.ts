import { WeightingFunction } from "./WeightingFunction";
/**
 * Checks if given name is reserved for inbuilt weighting function factories.
 *
 * @param name Weighting function factory name.
 *
 * @category Filter Weighting Function
 */
export declare function isReservedWeightingFunctionName(name: string): boolean;
/**
 * Checks if weighting function factory with given name is registered.
 *
 * @param name Weighting function factory name.
 *
 * @category Filter Weighting Function
 */
export declare function isRegisteredWeightingFunctionName(name: string): boolean;
/**
 * Registers weighting function factory under given name.
 *
 * @param name Weighting function factory name.
 * @param factory Weighting function factory.
 * @param [replace=false] Replace existing factory if any.
 * @throws {@link InvalidArgument} When trying to register factory under name which is already registered and not forced
 * to be replaced.
 * @throws {@link ReservedName} When trying to register factory under reserved name.
 *
 * @category Filter Weighting Function
 */
export declare function registerWeightingFunctionFactory(name: string, factory: (...args: any[]) => WeightingFunction, replace?: boolean): void;
/**
 * Unregisters weighting function factory under given name.
 *
 * @param name Weighting function factory name.
 * @throws {@link ReservedName} When trying to unregister factory under reserved name.
 *
 * @category Filter Weighting Function
 */
export declare function unregisterWeightingFunctionFactory(name: string): void;
/**
 * Returns weighting function factory, registered under given name.
 *
 * @param name Weighting function factory name.
 * @throws {@link NotFound} When factory under given name can't be found.
 *
 * @category Filter Weighting Function
 */
export declare function getWeightingFunctionFactory(name: string): (...args: any[]) => WeightingFunction;
/**
 * Returns weighting function by its name and factory arguments.
 *
 * @param factoryName Weighting function name.
 * @param factoryArgs Weighting function factory arguments.
 * @throws {@link NotFound}
 *
 * @category Filter Weighting Function
 */
export declare function createWeightingFunction(factoryName: string, factoryArgs: any[]): WeightingFunction;
