import {FilterFunction} from "./FilterFunction";

export type FilterPreset = {
    filterFunctionFactory(...args: any[]): FilterFunction,
    filterFunctionFactoryArgs: any[],
    windowFunctionFactory(...args: any[]): FilterFunction,
    windowFunctionFactoryArgs: any[],
    support: number,
    scale: number,
    blur: number,
    windowSupport?: number
};