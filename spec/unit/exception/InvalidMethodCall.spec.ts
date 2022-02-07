import {InvalidMethodCall, LensException} from "../../../src";

describe('InvalidMethodCall exception class', () => {
    let exception: InvalidMethodCall;

    beforeEach(() => {
        exception = new InvalidMethodCall('Message');
    });

    it ('Should be instance of LensException and Error', () => {
        expect(exception).toBeInstanceOf(LensException);
        expect(exception).toBeInstanceOf(Error);
    });

    it (`Should have name 'InvalidMethodCall'`, () => {
        expect(exception.name).toBe('InvalidMethodCall');
    });
});