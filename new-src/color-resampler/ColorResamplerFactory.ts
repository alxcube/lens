import type { ImageAdapter } from "../image-adapter/ImageAdapter";
import type { ColorResampler } from "./ColorResampler";
import type { Color } from "../Color";
import type { ResampleFilter } from "../resample-filter/ResampleFilter";
import type { ReversePixelMapper } from "../pixel-mapper/ReversePixelMapper";

export interface ColorResamplerFactory {
  readonly supportsEwa: boolean;

  create(
    image: ImageAdapter<unknown>,
    reversePixelMapper: ReversePixelMapper,
    matteColor: Color,
    resampleFilter?: ResampleFilter
  ): ColorResampler;
}
