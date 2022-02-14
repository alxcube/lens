import {BoxFactory} from "../../../src/index";

describe('BoxFactory() function', () => {
    it ('Should return function that always returns 1', () => {
        const box = BoxFactory();
        expect(typeof box).toBe('function');
        expect(box()).toBe(1);
        expect(box(Math.random())).toBe(1);
    });
});