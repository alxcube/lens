import { WeightingFunction } from "./WeightingFunction";
/**
 * Returns weighting function by its name and factory arguments.
 *
 * @param factoryName Weighting function name.
 * @param factoryArgs Weighting function factory arguments.
 * @throws {@link InvalidArgument}
 */
export declare function createWeightingFunction(factoryName: string, factoryArgs: any[]): WeightingFunction;
