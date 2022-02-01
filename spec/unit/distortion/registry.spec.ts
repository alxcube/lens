import {isRegisteredName, registerDistortionFactory, getDistortionFactory, unregisterDistortionFactory} from "../../../src/distortion/registry";
import {Affine, Distortion, DistortionFactory, InvalidArgument, LensException} from "../../../src";

describe('Distortion registry module', () => {
    it ('Should contain inbuilt distortion factories after module is loaded', () => {
        Object.keys(Distortion).forEach(key => {
            // @ts-ignore
            expect(isRegisteredName(Distortion[key])).toBe(true);
        });
    });

    it ('Should register and unregister distortion factory under given name', () => {
        const name = 'affine-alias';
        const factory: DistortionFactory = (args: number[]) => Affine.fromControlPoints(args);
        expect(isRegisteredName(name)).toBeFalse();
        registerDistortionFactory(name, factory);
        expect(isRegisteredName(name)).toBeTrue();
        expect(getDistortionFactory(name)).toBe(factory);
        expect(isRegisteredName(name)).toBeTrue();
        unregisterDistortionFactory(name);
        expect(isRegisteredName(name)).toBeFalse();
    });

    it (`Should rewrite registered factory when 'replace' param of registerDistortionFactory is set to true`, () => {
        const name = 'affine-alias';
        const factory: DistortionFactory = (args: number[]) => Affine.fromControlPoints(args);
        const altFactory: DistortionFactory = (args: number[]) => Affine.fromControlPoints(args);
        registerDistortionFactory(name, factory);
        registerDistortionFactory(name, altFactory, true);
        expect(getDistortionFactory(name)).toBe(altFactory);
        unregisterDistortionFactory(name);
    });

    it (`Should throw InvalidArgument when 'replace' param of registerDistortionFactory is omitted or set to false, and provided name is already taken`, () => {
        const factory: DistortionFactory = (args: number[]) => Affine.fromControlPoints(args);
        expect(() => registerDistortionFactory(Distortion.AFFINE, factory)).toThrowError(InvalidArgument);
        expect(() => registerDistortionFactory(Distortion.AFFINE, factory, false)).toThrowError(InvalidArgument);
    });

    it ('Should throw LensException when trying to get factory under unregistered name', () => {
        expect(() => getDistortionFactory('UnknownName')).toThrowError(LensException);
    });
});