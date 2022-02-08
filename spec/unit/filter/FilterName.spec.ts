import {FilterName} from "../../../src";

describe('FilterName enum', () => {
    it ('Should be enum of specified strings', () => {
        expect(FilterName.ROBIDOUX).toBe('Robidoux');
        expect(FilterName.ROBIDOUX_SHARP).toBe('RobidouxSharp');
        expect(FilterName.BOX).toBe('Box');
        expect(FilterName.TRIANGLE).toBe('Triangle');
        expect(FilterName.HERMITE).toBe('Hermite');
        expect(FilterName.HANN).toBe('Hann');
        expect(FilterName.HAMMING).toBe('Hamming');
        expect(FilterName.BLACKMAN).toBe('Blackman');
        expect(FilterName.GAUSSIAN).toBe('Gaussian');
        expect(FilterName.QUADRATIC).toBe('Quadratic');
        expect(FilterName.CUBIC).toBe('Cubic');
        expect(FilterName.CATROM).toBe('Catrom');
        expect(FilterName.MITCHELL).toBe('Mitchell');
        expect(FilterName.JINC).toBe('Jinc');
        expect(FilterName.SINC).toBe('Sinc');
        expect(FilterName.SINC_FAST).toBe('SincFast');
        expect(FilterName.KAISER).toBe('Kaiser');
        expect(FilterName.WELCH).toBe('Welch');
        expect(FilterName.PARZEN).toBe('Parzen');
        expect(FilterName.BOHMAN).toBe('Bohman');
        expect(FilterName.BARTLETT).toBe('Bartlett');
        expect(FilterName.LAGRANGE).toBe('Lagrange');
        expect(FilterName.LANCZOS).toBe('Lanczos');
        expect(FilterName.LANCZOS_SHARP).toBe('LanczosSharp');
        expect(FilterName.LANCZOS_2).toBe('Lanczos2');
        expect(FilterName.LANCZOS_2_SHARP).toBe('Lanczos2Sharp');
        expect(FilterName.COSINE).toBe('Cosine');
        expect(FilterName.SPLINE).toBe('Spline');
        expect(FilterName.LANCZOS_RADIUS).toBe('LanczosRadius');
        expect(FilterName.CUBIC_SPLINE).toBe('CubicSpline');
    });
});