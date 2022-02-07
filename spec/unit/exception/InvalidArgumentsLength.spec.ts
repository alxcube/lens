import {InvalidArgumentsLength, LensException} from "../../../src";

describe('InvalidArgumentsLength exception class', () => {
    let exception: InvalidArgumentsLength;

    beforeEach(() => {
        exception = new InvalidArgumentsLength('Message');
    });

    it ('Should be instance of LensException and Error', () => {
        expect(exception).toBeInstanceOf(LensException);
        expect(exception).toBeInstanceOf(Error);
    });

    it (`Should have name 'InvalidArgumentsLength'`, () => {
        expect(exception.name).toBe('InvalidArgumentsLength');
    });
});