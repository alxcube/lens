import { WeightingFunctionName } from "../weightingFunction/WeightingFunctionName";
/**
 * Filter preset object.
 *
 * @category Resample Filter
 */
export declare type FilterPreset = {
    /**
     * Filter function factory.
     */
    filterFunctionFactory: WeightingFunctionName | string;
    /**
     * Filter function factory arguments array.
     */
    filterFunctionFactoryArgs: any[];
    /**
     * Window function factory.
     */
    windowFunctionFactory: WeightingFunctionName | string;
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
