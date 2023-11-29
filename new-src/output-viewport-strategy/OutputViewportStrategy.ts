import type { ReversePixelMapper } from "../pixel-mapper/ReversePixelMapper";
import { Viewport } from "../image-adapter/Viewport";
import type { ImageAdapter } from "../image-adapter/ImageAdapter";
import type { ViewportLiteral } from "../image-adapter/ViewportLiteral";

export interface OutputViewportStrategy {
  readonly priority: number;
  match(
    reversePixelMapper: ReversePixelMapper,
    viewport: "bestFit" | boolean | ViewportLiteral
  ): boolean;
  getOutputViewport(
    image: ImageAdapter<unknown>,
    reversePixelMapper: ReversePixelMapper,
    viewport: "bestFit" | boolean | ViewportLiteral
  ): Viewport;
}
