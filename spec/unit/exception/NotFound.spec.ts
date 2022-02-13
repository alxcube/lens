import {NotFound, LensException, InvalidArgument} from "../../../src";

describe('NotFound exception class', () => {
    let exception: NotFound;

    beforeEach(() => {
        exception = new NotFound('Message');
    });

    it ('Should be instance of InvalidArgument, LensException and Error', () => {
        expect(exception).toBeInstanceOf(InvalidArgument);
        expect(exception).toBeInstanceOf(LensException);
        expect(exception).toBeInstanceOf(Error);
    });

    it (`Should have name 'NotFound'`, () => {
        expect(exception.name).toBe('NotFound');
    });
});