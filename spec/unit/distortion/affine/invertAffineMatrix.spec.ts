import {invertAffineMatrix} from "../../../../src/index";

describe('invertAffineMatrix() function', () => {
    it ('Should invert affine matrix', () => {
        expect(invertAffineMatrix([1, 0, 0, 0, 1, 0])).toEqual([1, -0, 0, -0, 1, 0]);
        expect(invertAffineMatrix([1, 1, 1, 0, 1, 1])).toEqual([1, -1, 0, -0, 1, -1]);
    });
});