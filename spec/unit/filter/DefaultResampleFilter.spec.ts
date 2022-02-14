import {DefaultResampleFilter, isResampleFilter, ResampleFilter} from "../../../src";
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

    it ('Should implement ResampleFilter interface', () => {
        expect(isResampleFilter(filter)).toBeTrue();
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