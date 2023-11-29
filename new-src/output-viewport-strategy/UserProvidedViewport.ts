import type { OutputViewportStrategy } from "./OutputViewportStrategy";
import type { ReversePixelMapper } from "../pixel-mapper";
import { isViewportLiteral, Viewport } from "../image-adapter";
import type { ImageAdapter, ViewportLiteral } from "../image-adapter";

export class UserProvidedViewport implements OutputViewportStrategy {
  readonly priority = 1;

  match(
    reversePixelMapper: ReversePixelMapper,
    viewport: "bestFit" | boolean | ViewportLiteral
  ): boolean {
    return isViewportLiteral(viewport);
  }

  getOutputViewport(
    image: ImageAdapter<unknown>,
    reversePixelMapper: ReversePixelMapper,
    viewport: "bestFit" | boolean | ViewportLiteral
  ): Viewport {
    if (isViewportLiteral(viewport)) {
      return Viewport.fromLiteral(viewport);
    }
    throw new TypeError("'viewport argument should be ViewportLiteral");
  }
}
