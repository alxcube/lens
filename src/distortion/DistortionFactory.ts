import {ReversePixelMapper} from "./ReversePixelMapper";
import {ImageAdapter} from "../image/ImageAdapter";
import {Viewport} from "../image/Viewport";

/**
 * Distortion factory function. Accepts array of distortion arguments and {@link ImageAdapter} as its arguments
 * and should return {@link ReversePixelMapper}.
 */
export type DistortionFactory = (args: number[], viewport?: Viewport) => ReversePixelMapper;