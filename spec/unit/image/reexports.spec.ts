import * as subject from '../../../src/image';

describe('Image reexports', () => {
    const classes = [
        'AbstractImageAdapter',
        'Canvas',
        'Viewport'
    ];

    const enums = [
        'InterpolationMethod',
        'VirtualPixelMethod'
    ];

    const functions = [
        'bindImageAdapterFactory',
        'unbindImageAdapterFactory',
        'resolveImageAdapter'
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