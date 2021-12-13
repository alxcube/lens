import type { FilterFunction } from "../types/FilterFunction";
export declare enum FilterFunctionName {
    Box = "box",
    Cubic_BC = "cubic_bc"
}
export declare function resolveFilterFunction(name: FilterFunctionName, args?: any[]): FilterFunction;
