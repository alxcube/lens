import * as subject from '../../../src/distortion/index';

describe('Distortion reexports', () => {
    const classes = [
        'Affine',
        'Arc',
        'Perspective',
        'DistortionProcessor'
    ];

    const enums = [
        'Distortion'
    ];

    const functions = [
        'AffineFactory',
        'AffineProjectionFactory',
        'PerspectiveFactory',
        'PerspectiveProjectionFactory',
        'ArcFactory',
        'applyAffineMatrix',
        'applyPerspectiveMatrix',
        'invertAffineMatrix',
        'invertPerspectiveMatrix',
        'isReservedDistortionName',
        'isRegisteredDistortionName',
        'registerDistortionFactory',
        'unregisterDistortionFactory',
        'getDistortionFactory',
        'isReversePixelMapper',
        'isReversePixelMapperWithEwaSupport',
        'isReversePixelMapperWithBestFit',
        'resolveDistortion'
    ];

    classes.forEach(className => {
        it (`Should reexport ${className} class`, () => {
            // @ts-ignore
            expect(typeof subject[className]).toBe('function');
        });
    });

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