import {FilterFunctionName} from "../filter/filterFunctionFactories";

export type FilterPreset = {
    filterFunctionFactory: FilterFunctionName,
    filterFunctionFactoryArgs: any[],
    windowFunctionFactory: FilterFunctionName,
    windowFunctionFactoryArgs: any[],
    support: number,
    scale: number,
    blur: number,
    windowSupport?: number
};