/**
 * Filter function factories registry.
 * @module
 * @internal
 */

import type {FilterFunction} from "../types";
import {FilterFunctionName} from "./FilterFunctionName";
import {InvalidArgument} from "../exception/index";
import {box, cubicBC} from "./filterFunctionFactories";
import {LensException} from "../exception";

const factories: Map<string, (...args: any[]) => FilterFunction> = new Map();

factories.set(FilterFunctionName.Box, box);
factories.set(FilterFunctionName.Cubic_BC, cubicBC);

/**
 * Resolves filter function by its factory name and factory arguments.
 *
 * @param name Filter function name.
 * @param args Array of filter function factory arguments.
 */
export function resolveFilterFunction(name: FilterFunctionName, args: any[] = []): FilterFunction {
    if (factories.has(name)) {
        const factory = factories.get(name);
        if (factory) {
            return factory.apply(null, args);
        } else {
            throw new LensException('Filter function is undefined.');
        }
    }

    throw new InvalidArgument(`any filter function: ${name}.`);
}