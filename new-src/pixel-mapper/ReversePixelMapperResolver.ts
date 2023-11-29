import type {
  GetReversePixelMapperFactoryArgs,
  ReversePixelMapperFactoriesPoolKeyMap,
} from "./ReversePixelMapperFactoriesPool";
import { Viewport } from "../image-adapter/Viewport";
import type { ReversePixelMapper } from "./ReversePixelMapper";

export interface ReversePixelMapperResolver {
  resolve<K extends keyof ReversePixelMapperFactoriesPoolKeyMap | string>(
    name: K,
    args: GetReversePixelMapperFactoryArgs<K>,
    viewport: Viewport
  ): ReversePixelMapper;
}
