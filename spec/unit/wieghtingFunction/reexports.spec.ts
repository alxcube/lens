import * as subject from '../../../src/weightingFunction';

describe('WeightingFunction reexports', () => {
    const enums = [
        'WeightingFunctionName'
    ];

    const functions = [
        'BoxWeightingFunctionFactory',
        'CubicBcWeightingFunctionFactory',
        'isRegisteredWeightingFunctionFactoryName',
        'isReservedWeightingFunctionFactoryName',
        'registerWeightingFunctionFactory',
        'unregisterWeightingFunctionFactory',
        'getWeightingFunctionFactory',
        'createWeightingFunction'
    ];

    enums.forEach(enumName => {
        it (`Should reexport ${enumName} enum`, () => {
            // @ts-ignore
            expect(typeof subject[enumName]).toBe('object');
        });
    });

    functions.forEach(fnName => {
        it (`Should reexport ${fnName}() function`, () => {
            // @ts-ignore
            expect(typeof subject[fnName]).toBe('function');
        });
    });
});