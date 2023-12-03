import type {
  GetReversePixelMapperFactoryArgs,
  ReversePixelMapperFactoriesPoolKeyMap,
} from "./ReversePixelMapperFactoriesPool";
import type { Viewport } from "../image-adapter";
import type { ReversePixelMapper } from "./ReversePixelMapper";

/**
 * ReversePixelMapper resolver interface.
 */
export interface ReversePixelMapperResolver {
  /**
   * Resolves ReversePixelMapper by its factory name, distortion arguments and source image viewport.
   *
   * @param name
   * @param args
   * @param viewport
   */
  resolve<K extends keyof ReversePixelMapperFactoriesPoolKeyMap | string>(
    name: K,
    args: GetReversePixelMapperFactoryArgs<K>,
    viewport: Viewport
  ): K extends keyof ReversePixelMapperFactoriesPoolKeyMap
    ? ReturnType<ReversePixelMapperFactoriesPoolKeyMap[K]["create"]>
    : ReversePixelMapper;
}
