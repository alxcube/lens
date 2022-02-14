import {degreesToRadians} from "../../../src/index";

describe('degreesToRadians()', () => {
    it ('Should convert degrees to radians', () => {
        const PI = Math.PI;
        [
            [0, 0],
            [15, PI/12],
            [30, PI/6],
            [45, PI/4],
            [60, PI/3],
            [75, 5*PI/12],
            [90, PI/2],
            [120, 2*PI/3],
            [135, 3*PI/4],
            [150, 5*PI/6],
            [180, PI],
            [270, 3*PI/2],
            [360, 2*PI]
        ].forEach(([deg, rad]) => {
            expect(degreesToRadians(deg)).toBe(rad);
        });
    });
});