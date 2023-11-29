import type {
  DistortionResult,
  DistortionServiceOptions,
} from "./distortion-processing";
import { serviceContainer } from "./serviceContainer";
import type {
  GetReversePixelMapperFactoryArgs,
  ReversePixelMapperFactoriesPoolKeyMap,
  ReversePixelMapper,
} from "./pixel-mapper";
import type { ImageAdapter } from "./image-adapter";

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
