import * as subject from '../../../src/math';

describe('Math reexports', () => {
    const classes = [
        'GaussJordanEliminationSolver',
        'LeastSquaresSolver'
    ];

    classes.forEach(className => {
        it (`Should reexport ${className} class`, () => {
            // @ts-ignore
            expect(typeof subject[className]).toBe('function');
        });
    });
});