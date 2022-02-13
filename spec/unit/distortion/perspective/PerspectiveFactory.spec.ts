import {
    InvalidArgumentsLength,
    Perspective,
    PerspectiveFactory,
    UnsolvableMatrix
} from "../../../../src/index";

describe('PerspectiveFactory() function', () => {
    it ('Should create Perspective instance from given control points mapping array', () => {
        const controlPoints = [
            0, 0, 0, 0,
            99, 0, 90, 5,
            99, 99, 80, 70,
            0, 99, 0, 80
        ];
        const instance = PerspectiveFactory(controlPoints);
        expect(instance).toBeInstanceOf(Perspective);
    });

    it ('Should throw InvalidArgumentsLength when arguments length is less than 16', () => {
        expect(() => PerspectiveFactory([
            0, 0, 0, 0,
            99, 0, 90, 5,
            99, 99, 80, 70,
            0, 99, 0
        ])).toThrowError(InvalidArgumentsLength);
    });

    it ('Should throw InvalidArgumentsLength when arguments length is not multiple of 4', () => {
        expect(() => PerspectiveFactory([
            0, 0, 0, 0,
            99, 0, 90, 5,
            99, 99, 80, 70,
            0, 99, 0, 80,
            1
        ])).toThrowError(InvalidArgumentsLength);
    });

    it ('Should throw UnsolvableMatrix when invalid control points mapping passed', () => {
        expect(() => PerspectiveFactory([
            0, 0, 0, 0,
            0, 0, 1, 1,
            0, 0, -1, -1,
            0, 0, 2, 2
        ]))
            .toThrowError(UnsolvableMatrix);
    });
});