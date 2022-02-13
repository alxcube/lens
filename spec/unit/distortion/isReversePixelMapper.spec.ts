import {isReversePixelMapper} from "../../../src/index";

describe('isReversePixelMapper() function', () => {
    it ('Should return true when object implements ReversePixelMapper interface and false otherwise', () => {
        const mock = {
            // @ts-ignore
            reverseMap(x, y) { return [x, y]}
        };

        expect(isReversePixelMapper(mock)).toBeFalse();

        // @ts-ignore
        mock.getValidity = function () { return 1 };

        expect(isReversePixelMapper(mock)).toBeTrue();
    });
});