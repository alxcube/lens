import type { ColorResampler } from "./ColorResampler";
import type { ImageAdapter } from "../image-adapter/ImageAdapter";
import type { ReversePixelMapper } from "../pixel-mapper/ReversePixelMapper";
import type { ResampleFilterPresetsPoolKeyMap } from "../resample-filter/ResampleFilterPresetsPool";
import type { FilterPreset } from "../../src";
import type { ResampleFilter } from "../resample-filter/ResampleFilter";
import type { Color } from "../Color";
import type { ColorResamplerFactoriesPoolKeyMap } from "./ColorResamplerFactoriesPool";

export type ColorResamplerResolverOptions = {
  filter?:
    | keyof ResampleFilterPresetsPoolKeyMap
    | FilterPreset
    | ResampleFilter;
  matteColor?: Color;
  preferredResampler?: keyof ColorResamplerFactoriesPoolKeyMap | string;
};
export interface ColorResamplerResolver {
  resolve(
    image: ImageAdapter<unknown>,
    reversePixelMapper: ReversePixelMapper,
    options?: ColorResamplerResolverOptions
  ): ColorResampler;
}
