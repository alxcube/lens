import type { Color } from "../../types";
import type { HasAverageColor } from "../HasAverageColor";
import type { HasBackgroundColor } from "../HasBackgroundColor";
import type { VirtualViewportPixelAccessor } from "../VirtualViewportPixelAccessor";
import { AbstractVirtualPixelDecorator } from "./AbstractVirtualPixelDecorator";

/**
 * HorizontalTileEdge virtual pixel decorator: tile horizontally, closest edge
 * vertically.
 */
export class HorizontalTileEdgeVirtualPixel<
  DecoratedType extends VirtualViewportPixelAccessor &
    HasAverageColor &
    HasBackgroundColor
> extends AbstractVirtualPixelDecorator<DecoratedType> {
  /**
   * Tiles horizontally (x modulo width) and clamps y to the closest edge row,
   * so pixels above or below the image keep tiling along x. Same as IM
   * HorizontalTileEdgeVirtualPixelMethod (cache.c, GetVirtualPixelCacheNexus).
   *
   * @inheritDoc
   */
  getVirtualPixelColor(x: number, y: number): Color {
    const rx = x % this.width;

    return this.decorated.getPixelColor(
      rx < 0 ? this.width + rx : rx,
      Math.max(0, Math.min(this.height - 1, y))
    );
  }
}
