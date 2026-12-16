import type { Viewport } from "../pixel-accessor";
import type { ReversePixelMapper } from "./ReversePixelMapper";
import { isReversePixelMapper } from "./ReversePixelMapper";

/**
 * Reverse pixel mapper that needs to know the output viewport before mapping,
 * e.g. DePolar, which (as in ImageMagick) maps output pixels relative to the
 * output image origin and ignores the output viewport offset.
 */
export interface OutputViewportAwareReversePixelMapper extends ReversePixelMapper {
  /**
   * Called by the distortion controller once the output viewport is resolved,
   * before any pixel is mapped. The viewport is in output coordinates before
   * output scaling (supersampling) is applied.
   *
   * @param viewport Output viewport. Don't keep or modify it; copy what you need.
   */
  setOutputViewport(viewport: Viewport): void;
}

/**
 * Checks if given object implements OutputViewportAwareReversePixelMapper interface.
 *
 * @param obj
 */
export function isOutputViewportAwareReversePixelMapper(
  obj: unknown
): obj is OutputViewportAwareReversePixelMapper {
  type C = Partial<OutputViewportAwareReversePixelMapper>;
  return (
    isReversePixelMapper(obj) &&
    typeof (obj as C).setOutputViewport === "function"
  );
}
