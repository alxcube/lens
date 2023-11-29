import type { OutputViewportResolver } from "./OutputViewportResolver";
import type { ImageAdapter } from "../image-adapter/ImageAdapter";
import type { ReversePixelMapper } from "../pixel-mapper/ReversePixelMapper";
import type { ViewportLiteral } from "../image-adapter/ViewportLiteral";
import { Viewport } from "../image-adapter/Viewport";
import type { OutputViewportStrategiesPool } from "./OutputViewportStrategiesPool";

export class BaseOutputViewportResolver implements OutputViewportResolver {
  constructor(
    private readonly outputViewportStrategiesPool: OutputViewportStrategiesPool
  ) {}
  resolve(
    image: ImageAdapter<unknown>,
    reversePixelMapper: ReversePixelMapper,
    viewport: "bestFit" | boolean | ViewportLiteral
  ): Viewport {
    const strategies = this.outputViewportStrategiesPool.items();
    strategies.sort((a, b) => a.priority - b.priority);
    const strategy = strategies.find((s) =>
      s.match(reversePixelMapper, viewport)
    );
    if (!strategy) {
      throw new Error("Couldn't find matching output viewport strategy");
    }
    return strategy.getOutputViewport(image, reversePixelMapper, viewport);
  }
}
