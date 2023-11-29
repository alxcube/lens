import type { ReversePixelMapper } from "../pixel-mapper";
import type { Viewport, ViewportLiteral, ImageAdapter } from "../image-adapter";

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
