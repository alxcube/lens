import {testReexportsIntegrity} from "../../heplers/testReexportsIntegrity";
import * as weightingFunction from '../../../src/weightingFunction';

describe('weightingFunction submodule reexports', () => {
    testReexportsIntegrity(weightingFunction, {
        functions: [
            'BoxFactory',
            'CubicBCFactory',
            'createWeightingFunction',
            'getWeightingFunctionFactory',
            'isRegisteredWeightingFunctionName',
            'isReservedWeightingFunctionName',
            'registerWeightingFunctionFactory',
            'unregisterWeightingFunctionFactory',
        ],

        enums: [
            'WeightingFunctionName'
        ]
    });
});