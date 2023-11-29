import type { ImageAdapter } from "../image-adapter/ImageAdapter";
import type { ReversePixelMapper } from "../pixel-mapper/ReversePixelMapper";
import { Viewport } from "../image-adapter/Viewport";
import type { ViewportLiteral } from "../image-adapter/ViewportLiteral";

export interface OutputViewportResolver {
  resolve(
    image: ImageAdapter<unknown>,
    reversePixelMapper: ReversePixelMapper,
    viewport: "bestFit" | boolean | ViewportLiteral
  ): Viewport;
}
