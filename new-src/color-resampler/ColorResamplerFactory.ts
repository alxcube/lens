import type { ImageAdapter } from "../image-adapter";
import type { ColorResampler } from "./ColorResampler";
import type { Color } from "../types";
import type { ResampleFilter } from "../resample-filter";
import type { ReversePixelMapper } from "../pixel-mapper";

/**
 * ColorResampler factory interface.
 */
export interface ColorResamplerFactory {
  /**
   * Flag of Elliptical Weighted Average support of produced ColorResampler.
   */
  readonly supportsEwa: boolean;

  /**
   * Flag of resample filter requirement for current factory.
   */
  readonly requiresResampleFilter: boolean;

  /**
   * Creates ColorResampler instance.
   *
   * @param image
   * @param reversePixelMapper
   * @param matteColor
   * @param resampleFilter
   */
  create(
    image: ImageAdapter<unknown>,
    reversePixelMapper: ReversePixelMapper,
    matteColor: Color,
    resampleFilter?: ResampleFilter
  ): ColorResampler;
}
