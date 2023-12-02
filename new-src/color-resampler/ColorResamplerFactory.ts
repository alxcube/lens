import type { ImageAdapter } from "../image-adapter";
import type { ColorResampler } from "./ColorResampler";
import type { Color } from "../types";
import type { ResampleFilter } from "../resample-filter";
import type { ReversePixelMapper } from "../pixel-mapper";

export interface ColorResamplerFactory {
  readonly supportsEwa: boolean;
  readonly requiresResampleFilter: boolean;

  create(
    image: ImageAdapter<unknown>,
    reversePixelMapper: ReversePixelMapper,
    matteColor: Color,
    resampleFilter?: ResampleFilter
  ): ColorResampler;
}
