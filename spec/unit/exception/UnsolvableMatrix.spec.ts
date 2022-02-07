import {UnsolvableMatrix, LensException} from "../../../src";

describe('UnsolvableMatrix exception class', () => {
    let exception: UnsolvableMatrix;

    beforeEach(() => {
        exception = new UnsolvableMatrix('Message');
    });

    it ('Should be instance of LensException and Error', () => {
        expect(exception).toBeInstanceOf(LensException);
        expect(exception).toBeInstanceOf(Error);
    });

    it (`Should have name 'UnsolvableMatrix'`, () => {
        expect(exception.name).toBe('UnsolvableMatrix');
    });
});