import {isReversePixelMapperWithBestFit} from "../../../src/index";

describe('isReversePixelMapperWithBestFit() function', () => {
    it ('Should return true if object implements ReversePixelMapperWithBestFit and false otherwise', () => {
        const mock = {
            reverseMap() {},
            getValidity() {},
            getBestFitViewport() {}
        };

        expect(isReversePixelMapperWithBestFit(mock)).toBeTrue();

        // @ts-ignore
        delete mock.getBestFitViewport;

        expect(isReversePixelMapperWithBestFit(mock)).toBeFalse();
    });
});