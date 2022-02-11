import {WeightingFunction} from "./WeightingFunction";
import {get as getWeightingFunctionFactory} from "./factoriesRegistry";

/**
 * Returns weighting function by its name and factory arguments.
 *
 * @param factoryName Weighting function name.
 * @param factoryArgs Weighting function factory arguments.
 * @throws {@link InvalidArgument}
 */
export function createWeightingFunction(factoryName: string, factoryArgs: any[]): WeightingFunction {
    return getWeightingFunctionFactory(factoryName).apply(null, factoryArgs);
}