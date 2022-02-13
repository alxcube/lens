import {isResampleFilter} from "../../../src/index";

describe('isResampleFilter() function', () => {
    it ('Should return true if object implements ResampleFilter interface and false otherwise',() => {
        const mock = {
            getWorkingSupport() {},
            getWeight() {}
        };

        expect(isResampleFilter(mock)).toBeTrue();

        // @ts-ignore
        delete mock.getWeight;

        expect(isResampleFilter(mock)).toBeFalse();
    });
});