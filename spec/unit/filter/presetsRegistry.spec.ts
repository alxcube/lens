import {
    createResampleFilterByPresetName,
    createResampleFilterUsingPreset, DefaultResampleFilter,
    FilterName,
    FilterPreset,
    getFilterPreset,
    InvalidArgument,
    isRegisteredFilterPresetName,
    isReservedFilterPresetName, NotFound, NotImplemented,
    registerFilterPreset, ReservedName,
    unregisterFilterPreset,
    WeightingFunctionName
} from "../../../src/index";

describe('Presets registry module', () => {
    const implementedFilterPresets = [
        FilterName.ROBIDOUX,
        FilterName.ROBIDOUX_SHARP,
        FilterName.BOX
    ];

    const notImplementedFilterPresets = Object.values<FilterName>(FilterName)
        .filter(presetName => !implementedFilterPresets.includes(presetName));

    let preset: FilterPreset;

    beforeEach(() => {
        preset = {
            filterFunctionFactory: 'filterFn',
            filterFunctionFactoryArgs: [],
            windowFunctionFactory: 'windowFn',
            windowFunctionFactoryArgs: [],
            support: 1,
            scale: 1
        };
    });

    it ('Should contain inbuilt filter presets', () => {
        implementedFilterPresets.forEach(key => {
            expect(isRegisteredFilterPresetName(key)).toBeTrue();
        });
    });

    it ('Should register and unregister filter preset under given name', () => {
        const presetName = 'Custom';
        expect(isRegisteredFilterPresetName(presetName)).toBeFalse();
        registerFilterPreset(presetName, preset);
        expect(isRegisteredFilterPresetName(presetName)).toBeTrue();
        expect(getFilterPreset(presetName)).toBe(preset);
        unregisterFilterPreset(presetName);
        expect(isRegisteredFilterPresetName(presetName)).toBeFalse();
    });

    it (`Should rewrite registered preset when 'replace' param of registerFilterPreset() is set to true`, () => {
        const presetName = 'Custom';
        const altPreset = Object.assign({}, preset);

        registerFilterPreset(presetName, preset);
        registerFilterPreset(presetName, altPreset, true);
        expect(getFilterPreset(presetName)).not.toBe(preset);
        expect(getFilterPreset(presetName)).toBe(altPreset);
        unregisterFilterPreset(presetName);
    });

    it (`Should throw InvalidArgument when 'replace' param of registerFilterPreset() is omitted or set to false, and provided name is already taken`, () => {
        const presetName = 'Custom';
        const altPreset = Object.assign({}, preset);

        registerFilterPreset(presetName, preset);
        expect(() => registerFilterPreset(presetName, altPreset)).toThrowError(InvalidArgument);
        expect(() => registerFilterPreset(presetName, altPreset, false)).toThrowError(InvalidArgument);
        unregisterFilterPreset(presetName);
    });

    it ('Should throw NotFound when trying to get factory under unregistered name', () => {
        expect(() => getFilterPreset('BadName')).toThrowError(NotFound);
    });

    it ('Should check if given preset name is reserved', () => {
        Object.values<FilterName>(FilterName).forEach(key => {
            expect(isReservedFilterPresetName(key)).toBeTrue();
        });

        expect(isReservedFilterPresetName('custom')).toBeFalse();
    });

    it ('Should create DefaultResampleFilterInstance from given filter preset', () => {
        const preset: FilterPreset = {
            filterFunctionFactory: WeightingFunctionName.BOX,
            filterFunctionFactoryArgs: [],
            windowFunctionFactory: WeightingFunctionName.BOX,
            windowFunctionFactoryArgs: [],
            support: 2,
            scale: 1
        };

        const filter = createResampleFilterUsingPreset(preset);

        expect(filter).toBeInstanceOf(DefaultResampleFilter);
    });

    it ('Should create DefaultResampleFilter instance, using filter preset name', () => {
        implementedFilterPresets.forEach(presetName => {
            expect(createResampleFilterByPresetName(presetName)).toBeInstanceOf(DefaultResampleFilter);
        });
    });

    it ('Should throw NotImplemented when trying to create filter using not implemented reserved preset name', () => {
        notImplementedFilterPresets.forEach(presetName => {
            expect(() => createResampleFilterByPresetName(presetName))
                .toThrowError(NotImplemented);
        });
    });

    it ('Should throw ReservedName when trying to register preset under reserved name', () => {
        Object.values<FilterName>(FilterName).forEach(presetName => {
            expect(() => registerFilterPreset(presetName, preset)).toThrowError(ReservedName);
        });
    });

    it ('Should throw ReservedName when trying to unregister preset under reserved name', () => {
        Object.values<FilterName>(FilterName).forEach(presetName => {
            expect(() => unregisterFilterPreset(presetName)).toThrowError(ReservedName);
        });
    });
});