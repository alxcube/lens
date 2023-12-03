import type { ReversePixelMapperFactory } from "../../src";
import { FakeReversePixelMapper } from "./FakeReversePixelMapper";

export class FakeReversePixelMapperFactory
  implements ReversePixelMapperFactory
{
  create(): FakeReversePixelMapper {
    return new FakeReversePixelMapper();
  }
}
