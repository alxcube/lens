import type {DistortionFactory} from "../types/DistortionFactory";
import Distortion from "./Distortion";
import Affine from "./Affine";
import Perspective from "./Perspective";
import Arc from "./Arc";
import type ImageAdapterInterface from "../image/ImageAdapterInterface";
import InvalidArgument from "../exception/InvalidArgument";
import LensException from "../exception/LensException";

const registry: Map<string, DistortionFactory> = new Map<string, DistortionFactory>();

registry.set(
    Distortion.ARC,
    (args: number[], image: ImageAdapterInterface) => Arc.fromArguments(image.getViewport(), args as [number])
);

registry.set(Distortion.AFFINE, Affine.fromControlPoints);

registry.set(Distortion.AFFINE_PROJECTION, Affine.fromForwardMatrix);

registry.set(Distortion.PERSPECTIVE, Perspective.fromControlPoints);

registry.set(Distortion.PERSPECTIVE_PROJECTION, Perspective.fromForwardMatrix);

export function isRegisteredName(name: string): boolean {
    return registry.has(name);
}

export function registerDistortionFactory(name: string, factory: DistortionFactory, replace = false): void {
    if (name.toUpperCase() in Distortion) {
        throw new InvalidArgument(`Name ${name} is reserved.`);
    }

    if (isRegisteredName(name) && !replace) {
        throw new InvalidArgument(`Name ${name} already registered.`);
    }

    registry.set(name, factory);
}

export function unregisterDistortionFactory(name: string): void {
    if (name.toUpperCase() in Distortion) {
        throw new InvalidArgument(`Can't unregister inbuilt factory: ${name}.`);
    }

    if (isRegisteredName(name)) {
        registry.delete(name);
    }
}

/**
 *
 * @param {string} name
 * @returns {DistortionFactory}
 * @throws {LensException}
 */
export function getDistortionFactory(name: string): DistortionFactory {
    if (isRegisteredName(name)) {
        return registry.get(name);
    }

    throw new LensException(`No distortion factory found for name: ${name}`);
}