import {Viewport} from "../image/Viewport";
import {ReversePixelMapper} from "./ReversePixelMapper";
import {get as getDistortionFactory} from "./distortionsRegistry";
import {ReversePixelMapperWithEwaSupport} from "./ReversePixelMapperWithEwaSupport";
import {ReversePixelMapperWithBestFit} from "./ReversePixelMapperWithBestFit";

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

/**
 * Checks if object implements ReversePixelMapper interface.
 *
 * @param obj
 */
export function isReversePixelMapper(obj: any): obj is ReversePixelMapper {
    return typeof obj === 'object' && obj !== null &&
        'reverseMap' in obj && typeof obj.reverseMap === 'function' &&
        'getValidity' in obj && typeof obj.getValidity === 'function';
}

/**
 * Checks if object implements ReversePixelMapperWithEwaSupport interface.
 *
 * @param obj
 */
export function isSupportingEwa(obj: any): obj is ReversePixelMapperWithEwaSupport {
    return (isReversePixelMapper(obj) as boolean) &&
        'hasConstantPartialDerivatives' in obj && typeof obj.hasConstantPartialDerivatives === 'boolean' &&
        'getPartialDerivatives' in obj && typeof obj.getPartialDerivatives === 'function';
}

/**
 * Checks if object implements ReversePixelMapperWithBestFit interface.
 *
 * @param obj
 */
export function isSupportingBestFit(obj: any): obj is ReversePixelMapperWithBestFit {
    return (isReversePixelMapper(obj) as boolean) &&
        'getBestFitViewport' in obj && typeof obj.getBestFitViewport === 'function';
}