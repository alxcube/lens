import {invertPerspectiveMatrix} from "../../../../src/index";

describe('invertPerspectiveMatrix() function', () => {
    it ('Should invert perspective matrix', () => {
        expect(invertPerspectiveMatrix([1, 0, 0, 0, 1, 0, 0, 0])).toEqual([1, 0, 0, 0, 1, 0, 0, 0]);
        expect(invertPerspectiveMatrix([1, 1, 1, 0, 1, 1, 0, 0])).toEqual([1, -1, 0, 0, 1, -1, 0, 0]);
    });
});