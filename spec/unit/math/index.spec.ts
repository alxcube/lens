import {testReexportsIntegrity} from "../../heplers/testReexportsIntegrity";
import * as math from '../../../src/math';

describe('math submodule reexports', () => {
    testReexportsIntegrity(math, {
        constants: {
            EPSILON: 'number',
            MAXIMUM_VALUE: 'number',
            M_2PI: 'number',
            M_PI2: 'number',
        },

        functions: [
            'degreesToRadians',
            'perceptibleReciprocal',
        ],

        classes: [
            'GaussJordanEliminationSolver',
            'LeastSquaresSolver',
        ]
    });
});