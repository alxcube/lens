/**
 * Filter function factories registry.
 * @module
 * @internal
 */
import type { FilterFunction } from "../types";
import { FilterFunctionName } from "./FilterFunctionName";
/**
 * Resolves filter function by its factory name and factory arguments.
 *
 * @param name Filter function name.
 * @param args Array of filter function factory arguments.
 */
export declare function resolveFilterFunction(name: FilterFunctionName, args?: any[]): FilterFunction;
