import { WeightingFunctionName } from "../weightingFunction/WeightingFunctionName";
/**
 * Filter preset object.
 */
export declare type FilterPreset = {
    /**
     * Filter function factory.
     */
    filterFunctionFactory: WeightingFunctionName;
    /**
     * Filter function factory arguments array.
     */
    filterFunctionFactoryArgs: any[];
    /**
     * Window function factory.
     */
    windowFunctionFactory: WeightingFunctionName;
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
};
