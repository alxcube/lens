import {FilterFunctionName} from "../filter/FilterFunctionName";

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