import type { ReversePixelMapperFactory } from "../../new-src";
import { FakeReversePixelMapper } from "./FakeReversePixelMapper";

export class FakeReversePixelMapperFactory
  implements ReversePixelMapperFactory
{
  create(): FakeReversePixelMapper {
    return new FakeReversePixelMapper();
  }
}
