import type { Color } from "../../types";
import type { HasAverageColor } from "../HasAverageColor";
import type { HasBackgroundColor } from "../HasBackgroundColor";
import type { VirtualViewportPixelAccessor } from "../VirtualViewportPixelAccessor";
import { AbstractVirtualPixelDecorator } from "./AbstractVirtualPixelDecorator";
import { virtualPixelModulo } from "./virtualPixelModulo";

/**
 * Mirror virtual pixel decorator.
 */
export class MirrorVirtualPixel<
  DecoratedType extends VirtualViewportPixelAccessor &
    HasAverageColor &
    HasBackgroundColor,
> extends AbstractVirtualPixelDecorator<DecoratedType> {
  /**
   * Odd tiles are flipped, so the image repeats as mirror images of itself
   * (period of two widths / heights). Same as IM MirrorVirtualPixelMethod
   * (cache.c, GetVirtualPixelCacheNexus).
   *
   * @inheritDoc
   */
  getVirtualPixelColor(x: number, y: number): Color {
    const xModulo = virtualPixelModulo(x, this.width);
    const yModulo = virtualPixelModulo(y, this.height);
    return this.decorated.getPixelColor(
      xModulo.quotient % 2 === 0
        ? xModulo.remainder
        : this.width - xModulo.remainder - 1,
      yModulo.quotient % 2 === 0
        ? yModulo.remainder
        : this.height - yModulo.remainder - 1
    );
  }
}
