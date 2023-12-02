import type { ReversePixelMapperResolver } from "./ReversePixelMapperResolver";
import type {
  GetReversePixelMapperFactoryArgs,
  ReversePixelMapperFactoriesPool,
  ReversePixelMapperFactoriesPoolKeyMap,
} from "./ReversePixelMapperFactoriesPool";
import type { Viewport } from "../image-adapter";
import type { ReversePixelMapper } from "./ReversePixelMapper";

export class BaseReversePixelMapperResolver
  implements ReversePixelMapperResolver
{
  constructor(
    private readonly reversePixelMapperFactoriesPool: ReversePixelMapperFactoriesPool
  ) {}

  resolve<K extends keyof ReversePixelMapperFactoriesPoolKeyMap | string>(
    name: K,
    args: GetReversePixelMapperFactoryArgs<K>,
    viewport: Viewport
  ): K extends keyof ReversePixelMapperFactoriesPoolKeyMap
    ? ReturnType<ReversePixelMapperFactoriesPoolKeyMap[K]["create"]>
    : ReversePixelMapper {
    const factory = this.reversePixelMapperFactoriesPool.get(name);
    return factory.create(
      args,
      viewport
    ) as K extends keyof ReversePixelMapperFactoriesPoolKeyMap
      ? ReturnType<ReversePixelMapperFactoriesPoolKeyMap[K]["create"]>
      : ReversePixelMapper;
  }
}
