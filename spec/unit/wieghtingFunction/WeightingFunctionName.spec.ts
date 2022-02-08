import {WeightingFunctionName} from "../../../src/weightingFunction/WeightingFunctionName";

describe('WeightingFunctionName enum',  () => {
    it ('Should be enum of specified strings', () => {
        expect(WeightingFunctionName.CUBIC_BC).toBe('CubicBC');
        expect(WeightingFunctionName.BOX).toBe('Box');
        expect(WeightingFunctionName.TRIANGLE).toBe('Triangle');
        expect(WeightingFunctionName.HANN).toBe('Hann');
        expect(WeightingFunctionName.HAMMING).toBe('Hamming');
        expect(WeightingFunctionName.BLACKMAN).toBe('Blackman');
        expect(WeightingFunctionName.GAUSSIAN).toBe('Gaussian');
        expect(WeightingFunctionName.QUADRATIC).toBe('Quadratic');
        expect(WeightingFunctionName.JINC).toBe('Jinc');
        expect(WeightingFunctionName.SINC).toBe('Sinc');
        expect(WeightingFunctionName.SINC_FAST).toBe('SincFast');
        expect(WeightingFunctionName.KAISER).toBe('Kaiser');
        expect(WeightingFunctionName.WELCH).toBe('Welch');
        expect(WeightingFunctionName.BOHMAN).toBe('Bohman');
        expect(WeightingFunctionName.LAGRANGE).toBe('Lagrange');
        expect(WeightingFunctionName.COSINE).toBe('Cosine');
    });
});