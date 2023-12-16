import { isPixelAccessor, type PixelAccessor } from "./PixelAccessor";
import type { VirtualPixelMethod } from "./VirtualPixelMethod";

/**
 * Image pixel accessor, considering virtual pixel method.
 */
export interface VirtualPixelAccessor extends PixelAccessor {
  /**
   * Returns used virtual pixel method.
   */
  getVirtualPixelMethod(): VirtualPixelMethod;
}

/**
 * Checks if passed argument is VirtualPixelAccessor.
 *
 * @param obj
 */
export function isVirtualPixelAccessor(
  obj: unknown
): obj is VirtualPixelAccessor {
  return (
    isPixelAccessor(obj) &&
    typeof (obj as Partial<VirtualPixelAccessor>).getVirtualPixelMethod ===
      "function"
  );
}
