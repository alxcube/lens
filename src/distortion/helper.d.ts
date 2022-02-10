import { Viewport } from "../image/Viewport";
import { ReversePixelMapper } from "./ReversePixelMapper";
import { ReversePixelMapperWithEwaSupport } from "./ReversePixelMapperWithEwaSupport";
import { ReversePixelMapperWithBestFit } from "./ReversePixelMapperWithBestFit";
/**
 * Creates distortion using its name, arguments and optionally a source image viewport.
 *
 * @param name Distortion name.
 * @param args Distortion arguments.
 * @param [viewport] Source image viewport.
 * @throws {@link InvalidArgument}
 */
export declare function createDistortion(name: string, args: number[], viewport?: Viewport): ReversePixelMapper;
/**
 * Checks if object implements ReversePixelMapper interface.
 *
 * @param obj
 */
export declare function isReversePixelMapper(obj: any): obj is ReversePixelMapper;
/**
 * Checks if object implements ReversePixelMapperWithEwaSupport interface.
 *
 * @param obj
 */
export declare function isSupportingEwa(obj: any): obj is ReversePixelMapperWithEwaSupport;
/**
 * Checks if object implements ReversePixelMapperWithBestFit interface.
 *
 * @param obj
 */
export declare function isSupportingBestFit(obj: any): obj is ReversePixelMapperWithBestFit;
