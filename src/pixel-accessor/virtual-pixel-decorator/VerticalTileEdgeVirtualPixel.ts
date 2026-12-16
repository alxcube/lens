import type { Color } from "../../types";
import type { HasAverageColor } from "../HasAverageColor";
import type { HasBackgroundColor } from "../HasBackgroundColor";
import type { VirtualViewportPixelAccessor } from "../VirtualViewportPixelAccessor";
import { AbstractVirtualPixelDecorator } from "./AbstractVirtualPixelDecorator";
import { virtualPixelModulo } from "./virtualPixelModulo";

/**
 * VerticalTileEdge virtual pixel decorator: tile vertically, closest edge
 * horizontally.
 */
export class VerticalTileEdgeVirtualPixel<
  DecoratedType extends VirtualViewportPixelAccessor &
    HasAverageColor &
    HasBackgroundColor,
> extends AbstractVirtualPixelDecorator<DecoratedType> {
  /**
   * Tiles vertically (y modulo height) and clamps x to the closest edge
   * column, so pixels left or right of the image keep tiling along y. Same as
   * IM VerticalTileEdgeVirtualPixelMethod (cache.c, GetVirtualPixelCacheNexus).
   *
   * @inheritDoc
   */
  getVirtualPixelColor(x: number, y: number): Color {
    return this.decorated.getPixelColor(
      Math.max(0, Math.min(this.width - 1, x)),
      virtualPixelModulo(y, this.height).remainder
    );
  }
}
