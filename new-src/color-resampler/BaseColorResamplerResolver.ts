import type {
  ColorResamplerResolver,
  ColorResamplerResolverOptions,
} from "./ColorResamplerResolver";
import type {
  ColorResamplerFactoriesPool,
  ColorResamplerFactoriesPoolKeyMap,
} from "./ColorResamplerFactoriesPool";
import type { ResampleFilterResolver } from "../resample-filter/ResampleFilterResolver";
import type { ImageAdapter } from "../image-adapter/ImageAdapter";
import type { ReversePixelMapper } from "../pixel-mapper/ReversePixelMapper";
import type { ColorResampler } from "./ColorResampler";
import type { ColorResamplerFactory } from "./ColorResamplerFactory";
import type { ResampleFilterPresetsPoolKeyMap } from "../resample-filter/ResampleFilterPresetsPool";
import type { FilterPreset } from "../../src";
import type { ResampleFilter } from "../resample-filter/ResampleFilter";

export class BaseColorResamplerResolver implements ColorResamplerResolver {
  constructor(
    private readonly colorResamplerFactoriesPool: ColorResamplerFactoriesPool,
    private readonly resampleFilterResolver: ResampleFilterResolver
  ) {}

  resolve(
    image: ImageAdapter<unknown>,
    reversePixelMapper: ReversePixelMapper,
    options: ColorResamplerResolverOptions = {}
  ): ColorResampler {
    const { preferredResampler, filter, matteColor = [0, 0, 0, 0] } = options;
    const factory = this.getColorResamplerFactory(preferredResampler, filter);
    let resampleFilter: ResampleFilter | undefined;
    if (filter && factory.supportsEwa) {
      resampleFilter = this.resampleFilterResolver.resolve(filter);
    }
    return factory.create(
      image,
      reversePixelMapper,
      matteColor,
      resampleFilter
    );
  }

  private getColorResamplerFactory(
    preferredResampler?: keyof ColorResamplerFactoriesPoolKeyMap | string,
    filter?:
      | keyof ResampleFilterPresetsPoolKeyMap
      | FilterPreset
      | ResampleFilter
  ): ColorResamplerFactory {
    let factory: ColorResamplerFactory | undefined;
    if (preferredResampler !== undefined) {
      return this.colorResamplerFactoriesPool.get(preferredResampler);
    } else if (filter !== undefined) {
      factory = this.colorResamplerFactoriesPool
        .items()
        .find((f) => f.supportsEwa);
      if (factory) {
        return factory;
      }
    }
    const factories = this.colorResamplerFactoriesPool.items();
    if (!factories.length) {
      throw new Error("No color resampler factories in pool.");
    }
    return factories[0];
  }
}
