import {isFilterPreset} from "../../../src/index";

describe('isFilterPreset function', () => {
    it ('Should return true if given object is filter preset and false otherwise', () => {
        const preset = {
            filterFunctionFactory: 'Box',
            filterFunctionFactoryArgs: [],
            windowFunctionFactory: 'Box',
            windowFunctionFactoryArgs: [],
            support: 1,
            scale: 1
        };

        expect(isFilterPreset(preset)).toBeTrue();

        // @ts-ignore
        delete preset.scale;

        expect(isFilterPreset(preset)).toBeFalse();
    });
});