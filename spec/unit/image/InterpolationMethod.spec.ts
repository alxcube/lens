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
        expect(InterpolationMethod.BILINEAR).toBe(5);
        expect(InterpolationMethod.BLEND).toBe(6);
        expect(InterpolationMethod.CATROM).toBe(7);
        expect(InterpolationMethod.INTEGER).toBe(8);
        expect(InterpolationMethod.MESH).toBe(9);
        expect(InterpolationMethod.NEAREST).toBe(10);
        expect(InterpolationMethod.SPLINE).toBe(11);
    });
});