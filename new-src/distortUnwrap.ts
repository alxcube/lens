import type { ImageAdapter } from "./image-adapter/ImageAdapter";
import type {
  GetReversePixelMapperFactoryArgs,
  ReversePixelMapperFactoriesPoolKeyMap,
} from "./pixel-mapper/ReversePixelMapperFactoriesPool";
import type { DistortionServiceOptions } from "./distortion-processing/DistortionService";
import { distort } from "./distort";

export async function distortUnwrap<
  ResourceType,
  K extends keyof ReversePixelMapperFactoriesPoolKeyMap
>(
  image: ResourceType | ImageAdapter<ResourceType>,
  distortion: K,
  args: GetReversePixelMapperFactoryArgs<K>,
  options?: DistortionServiceOptions
): Promise<ResourceType> {
  const result = await distort(image, distortion, args, options);
  return result.image.getResource();
}
