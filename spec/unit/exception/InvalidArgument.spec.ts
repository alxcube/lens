import {InvalidArgument, LensException} from "../../../src";

describe('InvalidArgument exception class', () => {
    let exception: InvalidArgument;

    beforeEach(() => {
        exception = new InvalidArgument('Message');
    });

    it ('Should be instance of LensException and Error', () => {
        expect(exception).toBeInstanceOf(LensException);
        expect(exception).toBeInstanceOf(Error);
    });

    it (`Should have name 'InvalidArgument'`, () => {
        expect(exception.name).toBe('InvalidArgument');
    });
});