import {Arc, ArcFactory, Viewport} from "../../../../src/index";

describe('ArcFactory function', () => {
    it ('Should accept 1-4 arguments and Viewport instance and return Arc instance', () => {
        [
            [90],
            [90, 180],
            [90, 0, 200],
            [90, 0, 200, 10]
        ].forEach(args => {
            // @ts-ignore
            const instance = ArcFactory(args, new Viewport(0, 0, 99, 99));
            expect(instance).toBeInstanceOf(Arc);
        });
    });
});