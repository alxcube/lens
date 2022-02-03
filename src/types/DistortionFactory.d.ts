import type ReversePixelMapper from "../distortion/ReversePixelMapper";
import type ImageAdapter from "../image/ImageAdapter";
/**
 * Distortion factory function. Accepts array of distortion arguments and {@link ImageAdapter} as its arguments
 * and should return {@link ReversePixelMapper}.
 */
export declare type DistortionFactory<ConcreteAdapter extends ImageAdapter<ConcreteAdapter> = ImageAdapter<any>> = (args: number[], image?: ImageAdapter<ConcreteAdapter>) => ReversePixelMapper;
