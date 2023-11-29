import type { ColorResampler } from "./ColorResampler";
import type { ImageAdapter } from "../image-adapter";
import type { ReversePixelMapper } from "../pixel-mapper";
import type {
  ResampleFilterPresetsPoolKeyMap,
  ResampleFilter,
} from "../resample-filter";
import type { FilterPreset } from "../../src";
import type { Color } from "../types";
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
