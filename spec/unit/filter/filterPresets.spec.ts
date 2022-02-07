import {
    createFilterByPresetName, createFilterUsingPreset, DefaultResampleFilter,
    FilterFunctionName,
    FilterName,
    FilterPreset,
    hasFilterPreset,
    InvalidArgument
} from "../../../src";
import {isReservedPresetName, registerPreset, unregisterPreset} from "../../../src/filter/filterPresets";

function makeFilterPreset(): FilterPreset {
    return {
        filterFunctionFactory: FilterFunctionName.Cubic_BC,
        filterFunctionFactoryArgs: [1, 1],
        windowFunctionFactory: FilterFunctionName.Box,
        windowFunctionFactoryArgs: [],
        support: 2,
        blur: 1,
        scale: 1,
        windowSupport: 2
    }
}

describe('Filter presets module', () => {
    it ('Should register filter preset under given name and unregister it', () => {
        const preset = makeFilterPreset();
        const presetName = 'custom';
        expect(hasFilterPreset(presetName)).toBeFalse();
        registerPreset(presetName, preset);
        expect(hasFilterPreset(presetName)).toBeTrue();
        unregisterPreset(presetName);
        expect(hasFilterPreset(presetName)).toBeFalse();
    });

    it ('Should throw InvalidArgument when trying to register preset under name that is already in use', () => {
        const preset = makeFilterPreset();
        const presetName = 'custom';
        registerPreset(presetName, preset);
        expect(() => registerPreset(presetName, preset)).toThrowError(InvalidArgument);
        unregisterPreset(presetName);
    });

    it (`Should not throw error when passing already registered preset name and 'replace' argument is true`, () => {
        const preset = makeFilterPreset();
        const presetName = 'custom';
        registerPreset(presetName, preset);
        registerPreset(presetName, preset, true);
        unregisterPreset(presetName);
    });

    it ('Should throw InvalidArgument when trying to replace inbuilt filter preset', () => {
        const preset = makeFilterPreset();
        expect(() => registerPreset(FilterName.ROBIDOUX, preset)).toThrowError(InvalidArgument);
        expect(() => registerPreset(FilterName.ROBIDOUX, preset, true)).toThrowError(InvalidArgument);
    });

    it ('Should throw InvalidArgument when trying to unregister inbuilt filter preset', () => {
        expect(() => unregisterPreset(FilterName.ROBIDOUX)).toThrowError(InvalidArgument);
    });

    it ('Should create DefaultResampleFilter instance using preset name', () => {
        const filter = createFilterByPresetName(FilterName.ROBIDOUX);
        expect(filter).toBeInstanceOf(DefaultResampleFilter);
    });

    it ('Should check if given preset name is already registered', () => {
        expect(hasFilterPreset(FilterName.ROBIDOUX)).toBeTrue();
        expect(hasFilterPreset('custom')).toBeFalse();
    });

    it ('Should check if given preset name is reserved', () => {
        expect(isReservedPresetName(FilterName.ROBIDOUX)).toBeTrue();
        expect(isReservedPresetName('robidoux_sharp')).toBeTrue();
        expect(isReservedPresetName('custom')).toBeFalse();
    });

    it ('Should create DefaultResampleFilter instance using preset', () => {
        expect(createFilterUsingPreset(makeFilterPreset())).toBeInstanceOf(DefaultResampleFilter);
    });
});