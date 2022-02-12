import {isRegisteredDistortionName, registerDistortionFactory, getDistortionFactory, unregisterDistortionFactory, isReservedDistortionName} from "../../../src/distortion/distortionsRegistry";
import {Affine} from "../../../src/distortion/affine/Affine";
import {Distortion} from "../../../src/distortion/Distortion";
import {DistortionFactory} from "../../../src/distortion/DistortionFactory";
import {InvalidArgument} from "../../../src/exception/InvalidArgument";
import {LensException} from "../../../src/exception/LensException";
import {AffineMatrix} from "../../../src/index";

describe('Distortion registry module', () => {
    it ('Should contain inbuilt distortion factories after module is loaded', () => {
        Object.values(Distortion).forEach(distortionName => {
            expect(isRegisteredDistortionName(distortionName)).toBeTrue();
        });
    });

    it ('Should register and unregister distortion factory under given name', () => {
        const name = 'affine-alias';
        const factory: DistortionFactory = (args: number[]) => Affine.fromForwardMatrix(args as AffineMatrix);
        expect(isRegisteredDistortionName(name)).toBeFalse();
        registerDistortionFactory(name, factory);
        expect(isRegisteredDistortionName(name)).toBeTrue();
        expect(getDistortionFactory(name)).toBe(factory);
        expect(isRegisteredDistortionName(name)).toBeTrue();
        unregisterDistortionFactory(name);
        expect(isRegisteredDistortionName(name)).toBeFalse();
    });

    it (`Should rewrite registered factory when 'replace' param of registerDistortionFactory is set to true`, () => {
        const name = 'affine-alias';
        const factory: DistortionFactory = (args: number[]) => Affine.fromForwardMatrix(args as AffineMatrix);
        const altFactory: DistortionFactory = (args: number[]) => Affine.fromForwardMatrix(args as AffineMatrix);
        registerDistortionFactory(name, factory);
        registerDistortionFactory(name, altFactory, true);
        expect(getDistortionFactory(name)).toBe(altFactory);
        unregisterDistortionFactory(name);
    });

    it (`Should throw InvalidArgument when 'replace' param of registerDistortionFactory is omitted or set to false, and provided name is already taken`, () => {
        const factory: DistortionFactory = (args: number[]) => Affine.fromForwardMatrix(args as AffineMatrix);
        expect(() => registerDistortionFactory(Distortion.AFFINE, factory)).toThrowError(InvalidArgument);
        expect(() => registerDistortionFactory(Distortion.AFFINE, factory, false)).toThrowError(InvalidArgument);
    });

    it ('Should throw LensException when trying to get factory under unregistered name', () => {
        expect(() => getDistortionFactory('UnknownName')).toThrowError(LensException);
    });

    it ('Should check if given name is reserved', () => {
        Object.values(Distortion).forEach(distortionName => {
            expect(isReservedDistortionName(distortionName)).toBe(true);
        });

        expect(isReservedDistortionName('RandomName')).toBeFalse();
    });
});