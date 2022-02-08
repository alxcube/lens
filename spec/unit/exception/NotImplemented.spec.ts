import {NotImplemented, LensException} from "../../../src";

describe('NotImplemented exception class', () => {
    let exception: NotImplemented;

    beforeEach(() => {
        exception = new NotImplemented('Message');
    });

    it ('Should be instance of LensException and Error', () => {
        expect(exception).toBeInstanceOf(LensException);
        expect(exception).toBeInstanceOf(Error);
    });

    it (`Should have name 'NotImplemented'`, () => {
        expect(exception.name).toBe('NotImplemented');
    });
});