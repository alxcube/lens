import {isReversePixelMapperWithEwaSupport} from "../../../src/index";

describe('isReversePixelMapperWithEwaSupport() function', () => {
    it ('Should return true when object implements ReversePixelMapperWithEwaSupport interface and false otherwise', () => {
        const mock = {
            reverseMap() {},
            getValidity() {},
            getPartialDerivatives() {},
            hasConstantPartialDerivatives: false
        };

        expect(isReversePixelMapperWithEwaSupport(mock)).toBeTrue();

        // @ts-ignore
        delete mock.getPartialDerivatives;

        expect(isReversePixelMapperWithEwaSupport(mock)).toBeFalse();
    });
});