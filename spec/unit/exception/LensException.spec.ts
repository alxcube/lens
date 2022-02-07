import {LensException} from "../../../src";

describe('LensException class', () => {
    let exception: LensException;

    beforeEach(() => {
        exception = new LensException('Message');
    });

    it ('Should be instanceof Error', () => {
        expect(exception).toBeInstanceOf(Error);
    });

    it (`Should have name 'LensException'`, () => {
        expect(exception.name).toBe('LensException');
    });
});