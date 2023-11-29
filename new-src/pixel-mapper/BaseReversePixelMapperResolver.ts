import type { ReversePixelMapperResolver } from "./ReversePixelMapperResolver";
import type {
  GetReversePixelMapperFactoryArgs,
  ReversePixelMapperFactoriesPool,
  ReversePixelMapperFactoriesPoolKeyMap,
} from "./ReversePixelMapperFactoriesPool";
import { Viewport } from "../image-adapter/Viewport";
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
  ): ReversePixelMapper {
    const factory = this.reversePixelMapperFactoriesPool.get(name);
    return factory.create(args, viewport);
  }
}
