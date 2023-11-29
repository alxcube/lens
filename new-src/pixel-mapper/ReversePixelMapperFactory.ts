import type { Viewport } from "../image-adapter";
import type { ReversePixelMapper } from "./ReversePixelMapper";

export interface ReversePixelMapperFactory<T extends number[] = number[]> {
  create(args: T, viewport: Viewport): ReversePixelMapper;
}
