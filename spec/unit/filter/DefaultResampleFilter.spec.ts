import {DefaultResampleFilter, ResampleFilter} from "../../../src";
import {BoxFactory} from "../../../src/weightingFunction/BoxFactory";
import {CubicBCFactory} from "../../../src/weightingFunction/CubicBCFactory";

describe('Default resample filter', () => {
    let filter: ResampleFilter;

    beforeEach(() => {
        filter = new DefaultResampleFilter(
            CubicBCFactory(1, 1),
            BoxFactory(),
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