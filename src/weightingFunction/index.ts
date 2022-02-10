export {BoxFactory as BoxWeightingFunctionFactory} from './BoxFactory';
export {CubicBCFactory as CubicBcWeightingFunctionFactory} from './CubicBCFactory';
export {
    isRegisteredName as isRegisteredWeightingFunctionFactoryName,
    isReservedName as isReservedWeightingFunctionFactoryName,
    register as registerWeightingFunctionFactory,
    unregister as unregisterWeightingFunctionFactory,
    get as getWeightingFunctionFactory
} from './factoriesRegistry';
export type {WeightingFunction} from './WeightingFunction';
export {WeightingFunctionName} from './WeightingFunctionName';
export * as weightingFunctionHelper from "./helper";