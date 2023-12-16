import { isPixelAccessor, type PixelAccessor } from "./PixelAccessor";
import type { Viewport } from "./Viewport";

/**
 * ImagePixelAccessor, having virtual viewport.
 */
export interface VirtualViewportPixelAccessor extends PixelAccessor {
  /**
   * Returns virtual viewport.
   */
  getViewport(): Viewport;
}

/**
 * Checks if given argument is VirtualViewportPixelAccessor.
 *
 * @param obj
 */
export function isVirtualViewportPixelAccessor(
  obj: unknown
): obj is VirtualViewportPixelAccessor {
  return (
    isPixelAccessor(obj) &&
    typeof (obj as Partial<VirtualViewportPixelAccessor>).getViewport ===
      "function"
  );
}
