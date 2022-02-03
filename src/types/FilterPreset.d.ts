import { FilterFunctionName } from "../filter/FilterFunctionName";
/**
 * Filter preset object.
 */
export declare type FilterPreset = {
    /**
     * Filter function factory.
     */
    filterFunctionFactory: FilterFunctionName;
    /**
     * Filter function factory arguments array.
     */
    filterFunctionFactoryArgs: any[];
    /**
     * Window function factory.
     */
    windowFunctionFactory: FilterFunctionName;
    /**
     * Window function factory array.
     */
    windowFunctionFactoryArgs: any[];
    /**
     * Filter support.
     */
    support: number;
    /**
     * DefaultResampleFilter scale.
     */
    scale: number;
    /**
     * Filter blur.
     */
    blur: number;
    /**
     * Filter window support.
     */
    windowSupport?: number;
};
