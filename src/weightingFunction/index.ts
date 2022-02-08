export {BoxFactory as BoxWeightingFunctionFactory} from './BoxFactory';
export {CubicBCFactory as CubicBcWeightingFunctionFactory} from './CubicBCFactory';
export {
    isRegisteredName as isRegisteredFunctionFactoryName,
    isReservedName as isReservedFunctionFactoryName,
    register as registerFunctionFactory,
    unregister as unregisterFunctionFactory,
    get as getFunctionFactory,
    resolveWeightingFunction
} from './factoriesRegistry';
export type {WeightingFunction} from './WeightingFunction';