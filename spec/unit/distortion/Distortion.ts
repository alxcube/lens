import {Distortion} from "../../../src";

describe('Distortion enum', () => {
    it ('Should be object', () => {
        expect(typeof Distortion).toBe('object');
    });

    it ('Should be enum of specified strings', () => {
        expect(Distortion.ARC).toBe('Arc');
        expect(Distortion.AFFINE).toBe('Affine');
        expect(Distortion.AFFINE_PROJECTION).toBe('AffineProjection');
        expect(Distortion.PERSPECTIVE).toBe('Perspective');
        expect(Distortion.PERSPECTIVE_PROJECTION).toBe('PerspectiveProjection');
        expect(Distortion.SCALE_ROTATE_TRANSLATE).toBe('ScaleRotateTranslate');
        expect(Distortion.BILINEAR_FORWARD).toBe('BilinearForward');
        expect(Distortion.BILINEAR_REVERSE).toBe('BilinearReverse');
        expect(Distortion.POLYNOMIAL).toBe('Polynomial');
        expect(Distortion.POLAR).toBe('Polar');
        expect(Distortion.DE_POLAR).toBe('DePolar');
        expect(Distortion.CYLINDER_TO_PLANE).toBe('Cylinder2Plane');
        expect(Distortion.PLANE_TO_CYLINDER).toBe('Plane2Cylinder');
        expect(Distortion.BARREL).toBe('Barrel');
        expect(Distortion.BARREL_INVERSE).toBe('BarrelInverse');
        expect(Distortion.SHEPARDS).toBe('Shepards');
    });
});