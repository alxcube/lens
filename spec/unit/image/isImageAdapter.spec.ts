import {isImageAdapter} from "../../../src/index";

describe('isImageAdapter() function', () => {
    it ('Should return true if given object implements ImageAdapter interface and false otherwise', () => {
        const mock = {
            width: 1,
            height: 1,
            getViewport() {},
            setViewport() {},
            getBackgroundColor() {},
            setBackgroundColor() {},
            getVirtualPixelMethod() {},
            setVirtualPixelMethod() {},
            getInterpolationMethod() {},
            setInterpolationMethod() {},
            getQuantumRange() {},
            getPixelColor() {},
            setPixelColor() {},
            getAverageColor() {},
            getBlank() {},
            getInterpolatedPixelColor() {},
            scale() {},
            getResource() {}
        };

        expect(isImageAdapter(mock)).toBeTrue();

        // Delete random key
        // @ts-ignore
        delete mock[Object.keys(mock).sort(() => Math.random() > 0.5 ? 1 : -1).pop()];

        expect(isImageAdapter(mock)).toBeFalse();
    });
});