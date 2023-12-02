import type {
  GetReversePixelMapperFactoryArgs,
  ReversePixelMapperFactoriesPoolKeyMap,
} from "./ReversePixelMapperFactoriesPool";
import type { Viewport } from "../image-adapter";
import type { ReversePixelMapper } from "./ReversePixelMapper";

export interface ReversePixelMapperResolver {
  resolve<K extends keyof ReversePixelMapperFactoriesPoolKeyMap | string>(
    name: K,
    args: GetReversePixelMapperFactoryArgs<K>,
    viewport: Viewport
  ): K extends keyof ReversePixelMapperFactoriesPoolKeyMap
    ? ReturnType<ReversePixelMapperFactoriesPoolKeyMap[K]["create"]>
    : ReversePixelMapper;
}
