import type { OutputViewportStrategy } from "./OutputViewportStrategy";
import type { ReversePixelMapper } from "../pixel-mapper/ReversePixelMapper";
import { isViewportLiteral, Viewport } from "../image-adapter/Viewport";
import type { ImageAdapter } from "../image-adapter/ImageAdapter";
import type { ViewportLiteral } from "../image-adapter/ViewportLiteral";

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
