import {FilterFunctionName} from "../../../src";

describe('FilterFunctionName enum',  () => {
    it ('Should be enum of specified strings', () => {
        expect(FilterFunctionName.Cubic_BC).toBe('cubic_bc');
        expect(FilterFunctionName.Box).toBe('box');
    });
});