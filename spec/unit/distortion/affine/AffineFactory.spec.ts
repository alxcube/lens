import {AffineFactory, InvalidArgumentsLength, UnsolvableMatrix} from "../../../../src";
import {Affine} from "../../../../src";

describe('AffineFactory() function', () => {
    it ('Should create Affine instance from given control points mapping array', () => {
        const instance = AffineFactory([0, 0, 1, 1]);
        expect(instance).toBeInstanceOf(Affine);
    });

    it ('Should throw InvalidArgumentsLength when arguments length is not multiple of 4', () => {
        [
            [0],
            [0, 0],
            [0, 0, 1],
            [0, 0, 1, 1, 2]
        ].forEach(args => {
            expect(() => AffineFactory(args)).toThrowError(InvalidArgumentsLength);
        });
    });

    it ('Should throw InvalidArgumentsLength when arguments length is 0', () => {
        expect(() => AffineFactory([])).toThrowError(InvalidArgumentsLength);
    });

    it ('Should throw UnsolvableMatrix when invalid control points mapping passed', () => {
        expect(() => AffineFactory([
            0, 0, 0, 0,
            0, 0, 1, 1,
            0, 0, -1, -1
        ]))
            .toThrowError(UnsolvableMatrix);
    });
});