export {BoxFactory as BoxWeightingFunctionFactory} from './BoxFactory';
export {CubicBCFactory as CubicBcWeightingFunctionFactory} from './CubicBCFactory';
export {
    isRegisteredName as isRegisteredWeightingFunctionFactoryName,
    isReservedName as isReservedWeightingFunctionFactoryName,
    register as registerWeightingFunctionFactory,
    unregister as unregisterWeightingFunctionFactory,
    get as getWeightingFunctionFactory
} from './factoriesRegistry';
export * from './WeightingFunction';
export * from './WeightingFunctionName';
export * from './createWeightingFunction';