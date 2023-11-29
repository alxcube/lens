import type {
  DistortionResult,
  DistortionServiceOptions,
} from "./distortion-processing/DistortionService";
import { serviceContainer } from "./serviceContainer";
import type {
  GetReversePixelMapperFactoryArgs,
  ReversePixelMapperFactoriesPoolKeyMap,
} from "./pixel-mapper/ReversePixelMapperFactoriesPool";
import type { ImageAdapter } from "./image-adapter/ImageAdapter";
import type { ReversePixelMapper } from "./pixel-mapper/ReversePixelMapper";

export function distort<
  ResourceType,
  K extends keyof ReversePixelMapperFactoriesPoolKeyMap
>(
  image: ResourceType | ImageAdapter<ResourceType>,
  distortion: K,
  args: GetReversePixelMapperFactoryArgs<K>,
  options?: DistortionServiceOptions
): Promise<DistortionResult<ResourceType>>;

export function distort<ResourceType>(
  image: ResourceType | ImageAdapter<ResourceType>,
  reversePixelMapper: ReversePixelMapper,
  options?: DistortionServiceOptions
): Promise<DistortionResult<ResourceType>>;

export function distort<ResourceType>(
  image: ResourceType | ImageAdapter<ResourceType>,
  distortionOrMapper:
    | keyof ReversePixelMapperFactoriesPoolKeyMap
    | string
    | ReversePixelMapper,
  argsOrOptions: number[] | DistortionServiceOptions | undefined,
  mayBeOptions?: DistortionServiceOptions
): Promise<DistortionResult<ResourceType>> {
  return serviceContainer
    .resolve("DistortionService")
    .distort(image, distortionOrMapper, argsOrOptions, mayBeOptions);
}
