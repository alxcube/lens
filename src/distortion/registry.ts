/**
 * Registry of reverse pixel mappers (distortions) factories.
 * @internal
 * @module
 */

import type {DistortionFactory} from "../types/DistortionFactory";
import Distortion from "./Distortion";
import Affine from "./Affine";
import Perspective from "./Perspective";
import Arc from "./Arc";
import type ImageAdapter from "../image/ImageAdapter";
import InvalidArgument from "../exception/InvalidArgument";
import LensException from "../exception/LensException";
import type {PerspectiveMatrix} from "../types";

/**
 * Distortion factories storage.
 * @internal
 */
const registry: Map<string, DistortionFactory> = new Map<string, DistortionFactory>();

// Register factories for inbuilt distortions
registry.set(
    Distortion.ARC,
    <ConcreteAdapter extends ImageAdapter<ConcreteAdapter>>(
        args: number[],
        image: ImageAdapter<ConcreteAdapter>
    ) => Arc.fromArguments(image.getViewport(), args as [number])
);
registry.set(
    Distortion.AFFINE,
    Affine.fromControlPoints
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
    Perspective.fromControlPoints
);
registry.set(
    Distortion.PERSPECTIVE_PROJECTION,
    (args: number[]) => Perspective.fromForwardMatrix(args as PerspectiveMatrix)
);

/**
 * Checks if given distortion name is registered.
 *
 * @param name Distortion name.
 */
export function isRegisteredName(name: string): boolean {
    return registry.has(name);
}

/**
 * Registers reverse pixel mapper (distortion) factory under given name.
 * @param name Distortion name.
 * @param factory Distortion factory.
 * @param [replace=false] Replace existing registered factory if true.
 */
export function registerDistortionFactory(name: string, factory: DistortionFactory, replace = false): void {
    if (name.toUpperCase() in Distortion) {
        throw new InvalidArgument(`Name ${name} is reserved.`);
    }

    if (isRegisteredName(name) && !replace) {
        throw new InvalidArgument(`Name ${name} already registered.`);
    }

    registry.set(name, factory);
}

/**
 * Removes distortion factory from registry by given name.
 *
 * @param name Distortion name.
 */
export function unregisterDistortionFactory(name: string): void {
    if (name.toUpperCase() in Distortion) {
        throw new InvalidArgument(`Can't unregister inbuilt factory: ${name}.`);
    }

    if (isRegisteredName(name)) {
        registry.delete(name);
    }
}

/**
 * Returns registered distortion factory from registry by name.
 *
 * @param name Distortion name.
 * @returns Distortion factory.
 * @throws {@link LensException}
 */
export function getDistortionFactory(name: string): DistortionFactory {
    if (isRegisteredName(name)) {
        // @ts-ignore Presence check is performed above.
        return registry.get(name);
    }

    throw new LensException(`No distortion factory found for name: ${name}`);
}