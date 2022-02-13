import {Affine, NotFound, ReservedName} from "../../../src/index";
import {Distortion} from "../../../src/index";
import {DistortionFactory} from "../../../src/index";
import {
    getDistortionFactory,
    isRegisteredDistortionName,
    isReservedDistortionName,
    registerDistortionFactory,
    resolveDistortion,
    unregisterDistortionFactory
} from "../../../src/index";
import {InvalidArgument} from "../../../src/index";
import {AffineMatrix, Arc, NotImplemented, Perspective, Viewport} from "../../../src/index";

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

    it ('Should throw NotFound when trying to get factory under unregistered name', () => {
        expect(() => getDistortionFactory('UnknownName')).toThrowError(NotFound);
    });

    it ('Should check if given name is reserved', () => {
        Object.values(Distortion).forEach(distortionName => {
            expect(isReservedDistortionName(distortionName)).toBe(true);
        });

        expect(isReservedDistortionName('RandomName')).toBeFalse();
    });

    it ('Should resolve distortion instance by name, arguments and viewport optionally', () => {
        expect(
            resolveDistortion(
                Distortion.AFFINE,
                [0, 0, 1, 1]
            )
        ).toBeInstanceOf(Affine);

        expect(
            resolveDistortion(
                Distortion.AFFINE_PROJECTION,
                [1, 0, 0, 1, 0, 0]
            )
        ).toBeInstanceOf(Affine);

        expect(
            resolveDistortion(
                Distortion.PERSPECTIVE,
                [
                    0, 0, 0, 0,
                    99, 0, 95, 0,
                    99, 99, 80 , 80,
                    0, 99, 0, 99
                ]
            )
        ).toBeInstanceOf(Perspective);

        expect(
            resolveDistortion(
                Distortion.PERSPECTIVE_PROJECTION,
                [1, 0, 0, 0, 1, 0, 0, 0]
            )
        ).toBeInstanceOf(Perspective);

        expect(
            resolveDistortion(
                Distortion.ARC,
                [90],
                new Viewport(0, 0, 99, 99)
            )
        ).toBeInstanceOf(Arc);
    });

    it ('Should throw NotImplemented when trying to resolve not implemented distortions', () => {
        const implemented = [
            Distortion.AFFINE,
            Distortion.AFFINE_PROJECTION,
            Distortion.PERSPECTIVE,
            Distortion.PERSPECTIVE_PROJECTION,
            Distortion.ARC
        ];

        const notImplemented = Object.values<Distortion>(Distortion).filter(key => !implemented.includes(key));

        notImplemented.forEach(key => {
            expect(() => resolveDistortion(key, [])).toThrowError(NotImplemented);
        });
    });

    it ('Should throw ReservedName when trying to register distortion under reserved name', () => {
        const factory: DistortionFactory = (args: number[]) => Affine.fromForwardMatrix(args as AffineMatrix);
        Object.values<Distortion>(Distortion).forEach(name => {
            expect(() => registerDistortionFactory(name, factory)).toThrowError(ReservedName);
        });
    });

    it ('Should throw ReservedName when trying to unregister distortion under reserved name', () => {
        Object.values<Distortion>(Distortion).forEach(name => {
            expect(() => unregisterDistortionFactory(name)).toThrowError(ReservedName);
        });
    });
});