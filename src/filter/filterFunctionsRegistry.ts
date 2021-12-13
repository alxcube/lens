import type {FilterFunction} from "../types";
import {FilterFunctionName} from "./FilterFunctionName";
import {InvalidArgument} from "../exception/index";
import {box, cubicBC} from "./filterFunctionFactories";

const factories: Map<string, (...args: any[]) => FilterFunction> = new Map();

factories.set(FilterFunctionName.Box, box);
factories.set(FilterFunctionName.Cubic_BC, cubicBC);

export function resolveFilterFunction(name: FilterFunctionName, args: any[] = []): FilterFunction {
    if (factories.has(name)) {
        return factories.get(name).apply(null, args);
    }

    throw new InvalidArgument(`Unknown filter function: ${name}.`);
}