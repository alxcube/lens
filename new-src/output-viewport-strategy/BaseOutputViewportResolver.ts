import type { OutputViewportResolver } from "./OutputViewportResolver";
import type { ImageAdapter, Viewport, ViewportLiteral } from "../image-adapter";
import type { ReversePixelMapper } from "../pixel-mapper";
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
