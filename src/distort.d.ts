import type ImageAdapterInterface from "./image/ImageAdapterInterface";
import type Distortion from "./distortion/Distortion";
import type { DistortionOptions } from "./types/DistortionOptions";
import type { DistortionResult } from "./types/DistortionResult";
import type ReversePixelMapperInterface from "./distortion/ReversePixelMapperInterface";
/**
 * Distorts image using distortion name and arguments.
 *
 * @param image Image to distort.
 * @param distortion Distortion name.
 * @param args Distortion arguments.
 * @param [options] Distortion options.
 */
export default function distort(image: object | ImageAdapterInterface | Promise<ImageAdapterInterface>, distortion: Distortion | string, args: number[], options?: Partial<DistortionOptions>): Promise<DistortionResult>;
/**
 * Distorts image using distortion object (reverse pixel mapper).
 *
 * @param image Image to distort.
 * @param distortion Prepared distortion object (reverse pixel mapper).
 * @param [options] Distortion options.
 */
export default function distort(image: object | ImageAdapterInterface | Promise<ImageAdapterInterface>, distortion: ReversePixelMapperInterface, options?: Partial<DistortionOptions>): Promise<DistortionResult>;
