import {Perspective, PerspectiveProjectionFactory} from "../../../../src/index";

describe('AffineProjectionFactory() function', () => {
    it ('Should create Perspective instance using forward perpective matrix', () => {
        const instance = PerspectiveProjectionFactory([1, 0, 0, 0, 0, 1, 0, 0]);
        expect(instance).toBeInstanceOf(Perspective);
    });
});