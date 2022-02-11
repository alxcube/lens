import {Viewport} from "../image";
import {ReversePixelMapper} from "./ReversePixelMapper";
import {get as getDistortionFactory} from "./distortionsRegistry";

/**
 * Creates distortion using its name, arguments and optionally a source image viewport.
 *
 * @param name Distortion name.
 * @param args Distortion arguments.
 * @param [viewport] Source image viewport.
 * @throws {@link InvalidArgument}
 */
export function createDistortion(name: string, args: number[], viewport?: Viewport): ReversePixelMapper {
    return getDistortionFactory(name).call(null, args, viewport);
}