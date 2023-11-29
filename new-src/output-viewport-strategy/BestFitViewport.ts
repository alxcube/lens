import { isBestFitReversePixelMapper } from "../pixel-mapper";
import type { OutputViewportStrategy } from "./OutputViewportStrategy";
import type { ImageAdapter, Viewport, ViewportLiteral } from "../image-adapter";
import type { ReversePixelMapper } from "../pixel-mapper";

export class BestFitViewport implements OutputViewportStrategy {
  readonly priority = 2;

  match(
    reversePixelMapper: ReversePixelMapper,
    viewport: "bestFit" | boolean | ViewportLiteral
  ): boolean {
    return (
      isBestFitReversePixelMapper(reversePixelMapper) &&
      (reversePixelMapper.forceBestFit ||
        viewport === "bestFit" ||
        viewport === true)
    );
  }
  getOutputViewport(
    image: ImageAdapter<unknown>,
    reversePixelMapper: ReversePixelMapper
  ): Viewport {
    if (isBestFitReversePixelMapper(reversePixelMapper)) {
      return reversePixelMapper.getBestFitViewport(image.getViewport());
    }
    throw new TypeError(
      "Given ReversePixelMapper don't support best-fit output viewport"
    );
  }
}
