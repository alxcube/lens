import { ReversePixelMapper } from "./ReversePixelMapper";
import { Viewport } from "../image/Viewport";
/**
 * Distortion factory function. Accepts array of distortion arguments and {@link ImageAdapter} as its arguments
 * and should return {@link ReversePixelMapper}.
 */
export declare type DistortionFactory = (args: number[], viewport?: Viewport) => ReversePixelMapper;
