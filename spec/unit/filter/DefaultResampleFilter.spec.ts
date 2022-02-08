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

    describe('DefaultResampleFilter.getWorkingSupport()', () => {
        it ('Should return number', () => {
            const val = filter.getWorkingSupport();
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