import type { Color } from "../../types";
import type { HasAverageColor } from "../HasAverageColor";
import type { HasBackgroundColor } from "../HasBackgroundColor";
import type { VirtualViewportPixelAccessor } from "../VirtualViewportPixelAccessor";
import { AbstractVirtualPixelDecorator } from "./AbstractVirtualPixelDecorator";
import { virtualPixelModulo } from "./virtualPixelModulo";

/**
 * HorizontalTile virtual pixel decorator.
 */
export class HorizontalTileVirtualPixel<
  DecoratedType extends VirtualViewportPixelAccessor &
    HasAverageColor &
    HasBackgroundColor,
> extends AbstractVirtualPixelDecorator<DecoratedType> {
  /**
   * @inheritDoc
   */
  getVirtualPixelColor(x: number, y: number): Color {
    if (y < 0 || y >= this.height) {
      return this.decorated.getBackgroundColor();
    }
    return this.decorated.getPixelColor(
      virtualPixelModulo(x, this.width).remainder,
      virtualPixelModulo(y, this.height).remainder
    );
  }
}
