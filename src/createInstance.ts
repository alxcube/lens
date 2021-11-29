import type {DistortionOptions} from "./types/DistortionOptions";
import Lens from "./Lens";

export default function createInstance(options: Partial<DistortionOptions>): Lens {
    return new Lens(options);
}