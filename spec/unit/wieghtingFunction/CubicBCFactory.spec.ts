import {CubicBCFactory} from "../../../src/index";

describe('CubicBCFactory() function', () => {
    it ('Should accept two numbers as arguments and return function that accepts number as argument and returns number', () => {
        const cubicBC = CubicBCFactory(1, 1);
        expect(typeof cubicBC).toBe("function");
        const x = cubicBC(1);
        expect(typeof x).toBe('number');
    });
});