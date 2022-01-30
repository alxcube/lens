import {Distortion} from "../../../src";

describe('Distortion', () => {
    it ('should be object', () => {
        expect(typeof Distortion).toBe('object');
    });

    it ('should be enum of specified strings', () => {
        expect(Distortion.ARC).toBe('arc');
        expect(Distortion.AFFINE).toBe('affine');
        expect(Distortion.AFFINE_PROJECTION).toBe('affine_projection');
        expect(Distortion.PERSPECTIVE).toBe('perspective');
        expect(Distortion.PERSPECTIVE_PROJECTION).toBe('perspective_projection');
    });
});