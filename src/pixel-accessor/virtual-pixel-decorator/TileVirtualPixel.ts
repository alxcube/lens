import type { Color } from "../../types";
import type { HasAverageColor } from "../HasAverageColor";
import type { HasBackgroundColor } from "../HasBackgroundColor";
import type { VirtualViewportPixelAccessor } from "../VirtualViewportPixelAccessor";
import { AbstractVirtualPixelDecorator } from "./AbstractVirtualPixelDecorator";
import { virtualPixelModulo } from "./virtualPixelModulo";

/**
 * Tile virtual pixel decorator.
 */
export class TileVirtualPixel<
  DecoratedType extends VirtualViewportPixelAccessor &
    HasAverageColor &
    HasBackgroundColor,
> extends AbstractVirtualPixelDecorator<DecoratedType> {
  /**
   * @inheritDoc
   */
  getVirtualPixelColor(x: number, y: number): Color {
    return this.decorated.getPixelColor(
      virtualPixelModulo(x, this.width).remainder,
      virtualPixelModulo(y, this.height).remainder
    );
  }
}
