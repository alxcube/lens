import {InterpolationMethod} from "../../../src";

describe('InterpolationMethod enum', () => {
    it ('Should be object', () => {
        expect(typeof InterpolationMethod).toBe('object');
    });

    it ('Should contain constants with specified values', () => {
        expect(InterpolationMethod.AVERAGE).toBe(1);
        expect(InterpolationMethod.AVERAGE_9).toBe(2);
        expect(InterpolationMethod.AVERAGE_16).toBe(3);
        expect(InterpolationMethod.BACKGROUND).toBe(4);
        expect(InterpolationMethod.INTEGER).toBe(8);
    });
});