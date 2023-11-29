import type {
  DistortionController,
  DistortionControllerOptions,
} from "./DistortionController";
import type { ReversePixelMapperResolver } from "../pixel-mapper/ReversePixelMapperResolver";
import type { ImageAdapter } from "../image-adapter/ImageAdapter";
import type {
  ColorResamplerResolver,
  ColorResamplerResolverOptions,
} from "../color-resampler/ColorResamplerResolver";
import type {
  GetReversePixelMapperFactoryArgs,
  ReversePixelMapperFactoriesPoolKeyMap,
} from "../pixel-mapper/ReversePixelMapperFactoriesPool";
import type { ReversePixelMapper } from "../pixel-mapper/ReversePixelMapper";
import { isReversePixelMapper } from "../pixel-mapper/isReversePixelMapper";
import type {
  ColorResamplerFactoriesPool,
  ColorResamplerFactoriesPoolKeyMap,
} from "../color-resampler/ColorResamplerFactoriesPool";
import type { ColorResampler } from "../color-resampler";
import { isEwaColorResampler } from "../color-resampler/isEwaColorResampler";
import type { ImageAdapterResolver } from "../image-adapter/ImageAdapterResolver";
import { isImageAdapter } from "../image-adapter/isImageAdapter";
import type { Color } from "../Color";
import { VirtualPixelMethod } from "../image-adapter/VirtualPixelMethod";
import { InterpolationMethod } from "../image-adapter/InterpolationMethod";
import type { Point } from "../Point";

export type DistortionServiceOptions = DistortionControllerOptions &
  Omit<ColorResamplerResolverOptions, "preferredResampler"> & {
    resample?: boolean | keyof ColorResamplerFactoriesPool;
    imageBackgroundColor?: Color;
    imageVirtualPixelMethod?: VirtualPixelMethod;
    imageInterpolationMethod?: InterpolationMethod;
    imageViewportOffset?: Point;
  };

export interface DistortionResult<ResourceType> {
  image: ImageAdapter<ResourceType>;
  distortion: ReversePixelMapper;
  startTimestamp: number;
  endTimestamp: number;
  duration: number;
  weightLookupTable?: number[];
}
export class DistortionService {
  constructor(
    private readonly reversePixelMapperResolver: ReversePixelMapperResolver,
    private readonly colorResamplerResolver: ColorResamplerResolver,
    private readonly distortionController: DistortionController,
    private readonly imageAdapterResolver: ImageAdapterResolver
  ) {}

  distort<ResourceType, K extends keyof ReversePixelMapperFactoriesPoolKeyMap>(
    image: ResourceType | ImageAdapter<ResourceType>,
    distortion: K,
    args: GetReversePixelMapperFactoryArgs<K>,
    options?: DistortionServiceOptions
  ): Promise<DistortionResult<ResourceType>>;
  distort<ResourceType>(
    image: ResourceType | ImageAdapter<ResourceType>,
    reversePixelMapper: ReversePixelMapper,
    options?: DistortionServiceOptions
  ): Promise<DistortionResult<ResourceType>>;
  distort<ResourceType>(
    image: ResourceType | ImageAdapter<ResourceType>,
    distortionOrMapper:
      | keyof ReversePixelMapperFactoriesPoolKeyMap
      | string
      | ReversePixelMapper,
    argsOrOptions: number[] | DistortionServiceOptions | undefined,
    mayBeOptions?: DistortionServiceOptions
  ): Promise<DistortionResult<ResourceType>>;
  async distort<ResourceType>(
    image: ResourceType | ImageAdapter<ResourceType>,
    distortionOrMapper:
      | keyof ReversePixelMapperFactoriesPoolKeyMap
      | string
      | ReversePixelMapper,
    argsOrOptions: number[] | DistortionServiceOptions | undefined,
    mayBeOptions?: DistortionServiceOptions
  ): Promise<DistortionResult<ResourceType>> {
    const [imageAdapter, reversePixelMapper, options] = this.clarifyArguments(
      image,
      distortionOrMapper,
      argsOrOptions,
      mayBeOptions
    );
    this.setImageAdapterOptions(imageAdapter, options);
    const colorResampler = this.getColorResampler(
      imageAdapter,
      reversePixelMapper,
      options
    );
    const startTimestamp = Date.now();
    const distortedImage = await this.distortionController.distort(
      imageAdapter,
      reversePixelMapper,
      colorResampler,
      options
    );
    const endTimestamp = Date.now();
    const weightLookupTable = isEwaColorResampler(colorResampler)
      ? colorResampler.getWeightLookupTable()
      : undefined;
    return {
      image: distortedImage,
      distortion: reversePixelMapper,
      startTimestamp,
      endTimestamp,
      duration: endTimestamp - startTimestamp,
      weightLookupTable,
    };
  }

  private resolveImageAdapter<ResourceType>(
    image: ResourceType | ImageAdapter<ResourceType>
  ): ImageAdapter<ResourceType> {
    if (isImageAdapter(image)) {
      return image;
    }
    return this.imageAdapterResolver.resolve(image);
  }

  private clarifyArguments<ResourceType>(
    image: ResourceType | ImageAdapter<ResourceType>,
    distortionOrMapper:
      | keyof ReversePixelMapperFactoriesPoolKeyMap
      | string
      | ReversePixelMapper,
    argsOrOptions: number[] | DistortionServiceOptions | undefined,
    mayBeOptions?: DistortionServiceOptions
  ): [
    ImageAdapter<ResourceType>,
    ReversePixelMapper,
    DistortionServiceOptions
  ] {
    const imageAdapter = this.resolveImageAdapter(image);

    let reversePixelMapper: ReversePixelMapper;
    let options: DistortionServiceOptions | undefined;

    if (isReversePixelMapper(distortionOrMapper)) {
      if (Array.isArray(argsOrOptions)) {
        throw new TypeError(
          "Argument 3 should be options object or undefined when passing ReversePixelMapper as second argument"
        );
      }
      reversePixelMapper = distortionOrMapper;
      options = argsOrOptions;
    } else {
      if (!Array.isArray(argsOrOptions)) {
        throw new TypeError("Missing distortion arguments");
      }
      reversePixelMapper = this.reversePixelMapperResolver.resolve(
        distortionOrMapper,
        argsOrOptions,
        imageAdapter.getViewport()
      );
      options = mayBeOptions;
    }

    return [imageAdapter, reversePixelMapper, options || {}];
  }

  private getColorResampler<T>(
    image: ImageAdapter<T>,
    reversePixelMapper: ReversePixelMapper,
    options: DistortionServiceOptions
  ): ColorResampler {
    const preferredResampler = this.getPreferredResamplerOption(options);
    const { matteColor, filter } = options;

    return this.colorResamplerResolver.resolve(image, reversePixelMapper, {
      preferredResampler,
      matteColor,
      filter,
    });
  }

  private getPreferredResamplerOption(
    options: DistortionServiceOptions
  ): keyof ColorResamplerFactoriesPoolKeyMap | string {
    const { resample = true } = options;
    if (resample === true) {
      return "ewa";
    } else if (resample === false) {
      return "point";
    }
    return resample;
  }

  private setImageAdapterOptions<T>(
    image: ImageAdapter<T>,
    options: DistortionServiceOptions
  ): void {
    const {
      imageBackgroundColor = [0, 0, 0, 0],
      imageVirtualPixelMethod = VirtualPixelMethod.TRANSPARENT,
      imageInterpolationMethod = InterpolationMethod.AVERAGE,
      imageViewportOffset,
    } = options;

    image.setBackgroundColor(imageBackgroundColor);
    image.setVirtualPixelMethod(imageVirtualPixelMethod);
    image.setInterpolationMethod(imageInterpolationMethod);
    if (imageViewportOffset) {
      image.getViewport().offset(...imageViewportOffset);
    }
  }
}
