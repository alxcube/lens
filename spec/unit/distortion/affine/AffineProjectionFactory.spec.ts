import {Affine, AffineProjectionFactory} from "../../../../src/index";

describe('AffineProjectionFactory() function', () => {
    it ('Should create Affine instance using forward affine matrix', () => {
        const instance = AffineProjectionFactory([1, 0, 0, 0, 1, 0]);
        expect(instance).toBeInstanceOf(Affine);
    });
});