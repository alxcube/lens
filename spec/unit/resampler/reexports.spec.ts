import * as subject from '../../../src/resampler';

describe('Resampler reexports', () => {
    const classes = [
        'EllipticalWeightedAverageResampler',
        'PointResampler',
    ];

    classes.forEach(className => {
        it (`Should reexport ${className} class`, () => {
            // @ts-ignore
            expect(typeof subject[className]).toBe('function');
        });
    });
});