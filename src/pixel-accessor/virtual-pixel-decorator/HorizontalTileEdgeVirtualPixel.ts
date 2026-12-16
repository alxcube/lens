import type { Color } from "../../types";
import type { HasAverageColor } from "../HasAverageColor";
import type { HasBackgroundColor } from "../HasBackgroundColor";
import type { VirtualViewportPixelAccessor } from "../VirtualViewportPixelAccessor";
import { AbstractVirtualPixelDecorator } from "./AbstractVirtualPixelDecorator";
import { virtualPixelModulo } from "./virtualPixelModulo";

/**
 * HorizontalTileEdge virtual pixel decorator: tile horizontally, closest edge
 * vertically.
 */
export class HorizontalTileEdgeVirtualPixel<
  DecoratedType extends VirtualViewportPixelAccessor &
    HasAverageColor &
    HasBackgroundColor,
> extends AbstractVirtualPixelDecorator<DecoratedType> {
  /**
   * Tiles horizontally (x modulo width) and clamps y to the closest edge row,
   * so pixels above or below the image keep tiling along x. Same as IM
   * HorizontalTileEdgeVirtualPixelMethod (cache.c, GetVirtualPixelCacheNexus).
   *
   * @inheritDoc
   */
  getVirtualPixelColor(x: number, y: number): Color {
    return this.decorated.getPixelColor(
      virtualPixelModulo(x, this.width).remainder,
      Math.max(0, Math.min(this.height - 1, y))
    );
  }
}
