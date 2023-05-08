import type { ReversePixelMapperWithBestFit } from "./ReversePixelMapperWithBestFit";
import { isReversePixelMapper } from "./isReversePixelMapper";

/**
 * Checks if object implements ReversePixelMapperWithBestFit interface.
 *
 * @param obj
 *
 * @category Reverse Pixel Mapper
 * @public
 */
export function isReversePixelMapperWithBestFit(
  obj: unknown
): obj is ReversePixelMapperWithBestFit {
  return (
    (isReversePixelMapper(obj) as boolean) &&
    "getBestFitViewport" in (obj as Partial<ReversePixelMapperWithBestFit>) &&
    typeof (obj as Partial<ReversePixelMapperWithBestFit>)
      .getBestFitViewport === "function"
  );
}
