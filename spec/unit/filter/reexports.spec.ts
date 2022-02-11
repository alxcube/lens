import * as subject from '../../../src/filter';

describe('Filter reexports', () => {
    const classes = [
        'DefaultResampleFilter'
    ];

    const enums = [
        'FilterName'
    ];

    const functions = [
        'isReservedFilterPresetName',
        'isRegisteredFilterPresetName',
        'registerFilterPreset',
        'unregisterFilterPreset',
        'getFilterPreset',
        'createResampleFilterByPresetName',
        'createResampleFilterUsingPreset',
        'isResampleFilter',
        'isFilterPreset'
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