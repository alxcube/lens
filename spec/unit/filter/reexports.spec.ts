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
        'getFilterPreset'
    ];

    const submodules = [
        'filterHelper'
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

    submodules.forEach(submoduleName => {
        it (`Should reexport ${submoduleName} module`, () => {
            // @ts-ignore
            expect(typeof subject[submoduleName]).toBe('object');
        });
    });
});