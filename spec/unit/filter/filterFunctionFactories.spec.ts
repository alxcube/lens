import {box, cubicBC} from "../../../src/filter/filterFunctionFactories";

describe('Filter function factories', () => {
    describe('box()', () => {
        it (`Should return function`, () => {
            const filterFn = box();
            expect(typeof filterFn).toBe('function');
        });

        it ("Should return 'box' function that always returns 1", () => {
            const filterFn = box();
            expect(filterFn()).toBe(1);
            expect(filterFn(1)).toBe(1);
            expect(filterFn(-0.123)).toBe(1);
        });
    });

    describe('cubicBC', () => {
        it ('Should return function which returns number', () => {
            const filterFn = cubicBC(1, 1);
            expect(typeof filterFn).toBe('function');
            const result = filterFn(0);
            expect(typeof result).toBe('number');
        });
    });
});