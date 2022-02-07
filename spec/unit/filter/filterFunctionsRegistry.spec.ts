import {FilterFunctionName, resolveFilterFunction} from "../../../src";

describe('Filter functions registry', () => {
    it ('Should resolve filter function by name and arguments array', () => {
        const box = resolveFilterFunction(FilterFunctionName.Box, []);
        expect(typeof box).toBe('function');

        const cubicBC = resolveFilterFunction(FilterFunctionName.Cubic_BC, [1, 1]);
        expect(typeof cubicBC).toBe('function');
    });
});