import type { Viewport } from "../image-adapter";
import type { ReversePixelMapper } from "./ReversePixelMapper";
import { isReversePixelMapper } from "./ReversePixelMapper";

export interface BestFitReversePixelMapper extends ReversePixelMapper {
  /**
   * Shows if distortion forces best fit for its performing.
   * This property is optional.
   */
  readonly forceBestFit?: boolean;

  /**
   * Returns calculated best-fit viewport for given source image viewport.
   *
   * @param viewport Source image viewport.
   * @returns Best-fit viewport for distortion result.
   */
  getBestFitViewport(viewport: Viewport): Viewport;
}

export function isBestFitReversePixelMapper(
  obj: unknown
): obj is BestFitReversePixelMapper {
  type C = Partial<BestFitReversePixelMapper>;
  return (
    isReversePixelMapper(obj) &&
    typeof (obj as C).getBestFitViewport === "function"
  );
}
