import {ReservedName, InvalidArgument, LensException} from "../../../src";

describe('ReservedName exception class', () => {
    let exception: ReservedName;

    beforeEach(() => {
        exception = new ReservedName('Message');
    });

    it ('Should be instance of InvalidArgument, LensException and Error', () => {
        expect(exception).toBeInstanceOf(InvalidArgument);
        expect(exception).toBeInstanceOf(LensException);
        expect(exception).toBeInstanceOf(Error);
    });

    it (`Should have name 'ReservedName'`, () => {
        expect(exception.name).toBe('ReservedName');
    });
});