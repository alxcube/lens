/**
 * Registry of reverse pixel mappers (distortions) factories.
 * @internal
 * @module
 */
import {DistortionFactory} from "./DistortionFactory";
import {Distortion} from "./Distortion";
import {Affine} from "./Affine";
import {Perspective} from "./Perspective";
import {Arc} from "./Arc";
import {Viewport} from "../image/Viewport";
import {InvalidArgument} from "../exception/InvalidArgument";
import {LensException} from "../exception/LensException";
import {NotImplemented} from "../exception/NotImplemented";
import {PerspectiveMatrix} from "./PerspectiveMatrix";

/**
 * Distortion factories registry.
 *
 * @internal
 */
const registry: Map<string, DistortionFactory> = new Map();

// Register factories for inbuilt distortions
registry.set(
    Distortion.ARC,
    (
        args: number[],
        viewport: Viewport
    ) => Arc.fromArguments(viewport, args as [number])
);
registry.set(
    Distortion.AFFINE,
    (args: number[]) => Affine.fromControlPoints(args)
);
registry.set(
    Distortion.AFFINE_PROJECTION,
    ([sx, ry, rx, sy, tx, ty]: [number, number, number, number, number, number]) => {
        // Change arguments order for ImageMagick AFFINE_PROJECTION distortion arguments compatibility.
        return Affine.fromForwardMatrix([sx, rx, tx, ry, sy, ty]);
    }
);
registry.set(
    Distortion.PERSPECTIVE,
    (args: number[]) => Perspective.fromControlPoints(args)
);
registry.set(
    Distortion.PERSPECTIVE_PROJECTION,
    (args: number[]) => Perspective.fromForwardMatrix(args as PerspectiveMatrix)
);

// Throw NotImplemented exception when try to instantiate not implemented distortion.
const notImplemented = (name: string): (() => never) => () => {
    throw new NotImplemented(`Distortion '${name}' is not implemented yet.`);
};
const implementedDistortions = Array.from(registry.keys());
Object.values<string>(Distortion).filter(key => !implementedDistortions.includes(key))
    .forEach(notImplementedDistortion => {
        registry.set(notImplementedDistortion, notImplemented(notImplementedDistortion));
    });

/**
 * Checks if given name is reserved for inbuilt distortions.
 *
 * @param name
 */
export function isReservedName(name: string): boolean {
    return Object.values<string>(Distortion).includes(name);
}

/**
 * Checks if distortion under given name is registered.
 *
 * @param name Distortion name.
 */
export function isRegisteredName(name: string): boolean {
    return registry.has(name);
}

/**
 * Registers reverse pixel mapper (distortion) factory under given name.
 *
 * @param name Distortion name.
 * @param factory Distortion factory.
 * @param [replace=false] Replace existing registered factory if true.
 * @throws {@link InvalidArgument} When trying to register distortion under name which is either reserved for inbuilt
 * distortions, or already registered and not forced to be replaced.
 */
export function register(name: string, factory: DistortionFactory, replace = false): void {
    if (isReservedName(name)) {
        throw new InvalidArgument(`Distortion name '${name}' is reserved.`);
    }

    if (isRegisteredName(name) && !replace) {
        throw new InvalidArgument(
            `Distortion name '${name}' is already registered. Choose another name or set 'replace' param to true.`
        );
    }

    registry.set(name, factory);
}

/**
 * Unregisters distortion under given name.
 *
 * @param name Distortion name.
 * @throws {@link InvalidArgument} When trying to unregister distortion under reserved name.
 */
export function unregister(name: string): void {
    if (isReservedName(name)) {
        throw new InvalidArgument(`Can't unregister distortion '${name}', because it's reserved.`);
    }

    if (isRegisteredName(name)) {
        registry.delete(name);
    }
}

/**
 * Returns distortion factory from registry by name.
 *
 * @param name Distortion name.
 * @returns Distortion factory.
 * @throws {@link InvalidArgument} When distortion under given name can't be found.
 */
export function get(name: string): DistortionFactory {
    if (isRegisteredName(name)) {
        const factory = registry.get(name);
        if (factory) {
            return factory;
        }
    }

    throw new LensException(`Distortion '${name}' was not found.`);
}