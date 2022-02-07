import {DefaultResampleFilter, ResampleFilter} from "../../../src";
import {box, cubicBC} from "../../../src/filter/filterFunctionFactories";

describe('Default resample filter', () => {
    let filter: ResampleFilter;

    beforeEach(() => {
        filter = new DefaultResampleFilter(
            cubicBC(1, 1),
            box(),
            2,
            1,
            1
        );
    });

    describe('DefaultResampleFilter.support', () => {
        it ('Should be number', () => {
            expect(typeof filter.support).toBe('number');
        });
    });

    describe('DefaultResampleFilter.scale', () => {
        it ('Should be number', () => {
            expect(typeof filter.scale).toBe('number');
        });
    });

    describe('DefaultResampleFilter.blur', () => {
        it ('Should be number', () => {
            expect(typeof filter.blur).toBe('number');
        });
    });

    describe('DefaultResampleFilter.windowSupport', () => {
        it ('Should be number', () => {
            expect(typeof filter.windowSupport).toBe('number');
        });
    });

    describe('DefaultResampleFilter.filter()', () => {
        it ('Should return number', () => {
            const val = filter.filter(1);
            expect(typeof val).toBe('number');
        });
    });

    describe('DefaultResampleFilter.window()', () => {
        it ('Should return number', () => {
            const val = filter.window(1);
            expect(typeof val).toBe('number');
        });
    });

    describe('DefaultResampleFilter.getWeight()', () => {
        it ('Should return number', () => {
            const val = filter.getWeight(1);
            expect(typeof val).toBe('number');
        });
    });
});