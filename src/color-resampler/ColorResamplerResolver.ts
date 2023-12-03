import type { ColorResampler } from "./ColorResampler";
import type { ImageAdapter } from "../image-adapter";
import type { ReversePixelMapper } from "../pixel-mapper";
import type {
  ResampleFilterPresetsPoolKeyMap,
  ResampleFilter,
  ResampleFilterPreset,
  ResampleFilterResolverOptions,
} from "../resample-filter";
import type { Color } from "../types";
import type { ColorResamplerFactoriesPoolKeyMap } from "./ColorResamplerFactoriesPool";

/**
 * ColorResamplerResolver options.
 */
export interface ColorResamplerResolverOptions
  extends ResampleFilterResolverOptions {
  /**
   * Resample filter. Can be filter preset name (member of FilterName enum), filter preset or ResampleFilter instance.
   */
  filter?:
    | keyof ResampleFilterPresetsPoolKeyMap
    | ResampleFilterPreset
    | ResampleFilter;

  /**
   * Matte color. Used for invalid pixel mappings, for which no real color can be calculated from source image.
   * @default [0, 0, 0, 0]
   */
  matteColor?: Color;

  /**
   * Preferred resampler name.
   */
  preferredResampler?: keyof ColorResamplerFactoriesPoolKeyMap | string;
}

/**
 * Interface for resolving appropriate color resampler for given image and reverse pixel mapper.
 */
export interface ColorResamplerResolver {
  /**
   * Resolves color resampler for given image, reverse pixel mapper and options.
   *
   * @param image
   * @param reversePixelMapper
   * @param options
   */
  resolve(
    image: ImageAdapter<unknown>,
    reversePixelMapper: ReversePixelMapper,
    options?: ColorResamplerResolverOptions
  ): ColorResampler;
}
