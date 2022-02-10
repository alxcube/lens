import {isRegisteredName, register, get, unregister, isReservedName} from "../../../src/distortion/distortionsRegistry";
import {Affine} from "../../../src/distortion/affine/Affine";
import {Distortion} from "../../../src/distortion/Distortion";
import {DistortionFactory} from "../../../src/distortion/DistortionFactory";
import {InvalidArgument} from "../../../src/exception/InvalidArgument";
import {LensException} from "../../../src/exception/LensException";

describe('Distortion registry module', () => {
    it ('Should contain inbuilt distortion factories after module is loaded', () => {
        Object.values(Distortion).forEach(distortionName => {
            expect(isRegisteredName(distortionName)).toBeTrue();
        });
    });

    it ('Should register and unregister distortion factory under given name', () => {
        const name = 'affine-alias';
        const factory: DistortionFactory = (args: number[]) => Affine.fromControlPoints(args);
        expect(isRegisteredName(name)).toBeFalse();
        register(name, factory);
        expect(isRegisteredName(name)).toBeTrue();
        expect(get(name)).toBe(factory);
        expect(isRegisteredName(name)).toBeTrue();
        unregister(name);
        expect(isRegisteredName(name)).toBeFalse();
    });

    it (`Should rewrite registered factory when 'replace' param of registerDistortionFactory is set to true`, () => {
        const name = 'affine-alias';
        const factory: DistortionFactory = (args: number[]) => Affine.fromControlPoints(args);
        const altFactory: DistortionFactory = (args: number[]) => Affine.fromControlPoints(args);
        register(name, factory);
        register(name, altFactory, true);
        expect(get(name)).toBe(altFactory);
        unregister(name);
    });

    it (`Should throw InvalidArgument when 'replace' param of registerDistortionFactory is omitted or set to false, and provided name is already taken`, () => {
        const factory: DistortionFactory = (args: number[]) => Affine.fromControlPoints(args);
        expect(() => register(Distortion.AFFINE, factory)).toThrowError(InvalidArgument);
        expect(() => register(Distortion.AFFINE, factory, false)).toThrowError(InvalidArgument);
    });

    it ('Should throw LensException when trying to get factory under unregistered name', () => {
        expect(() => get('UnknownName')).toThrowError(LensException);
    });

    it ('Should check if given name is reserved', () => {
        Object.values(Distortion).forEach(distortionName => {
            expect(isReservedName(distortionName)).toBe(true);
        });

        expect(isReservedName('RandomName')).toBeFalse();
    });
});