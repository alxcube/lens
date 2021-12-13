import { FilterFunctionName } from "../filter/FilterFunctionName";
export declare type FilterPreset = {
    filterFunctionFactory: FilterFunctionName;
    filterFunctionFactoryArgs: any[];
    windowFunctionFactory: FilterFunctionName;
    windowFunctionFactoryArgs: any[];
    support: number;
    scale: number;
    blur: number;
    windowSupport?: number;
};
