import type { ImageAdapter, Viewport, ViewportLiteral } from "../image-adapter";
import type { ReversePixelMapper } from "../pixel-mapper";

export interface OutputViewportResolver {
  resolve(
    image: ImageAdapter<unknown>,
    reversePixelMapper: ReversePixelMapper,
    viewport: "bestFit" | boolean | ViewportLiteral
  ): Viewport;
}
