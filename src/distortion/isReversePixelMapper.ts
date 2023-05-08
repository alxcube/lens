import type { ReversePixelMapper } from "./ReversePixelMapper";

/**
 * Checks if object implements ReversePixelMapper interface.
 *
 * @param obj
 *
 * @category Reverse Pixel Mapper
 * @public
 */
export function isReversePixelMapper(obj: unknown): obj is ReversePixelMapper {
  return (
    typeof obj === "object" &&
    obj !== null &&
    "reverseMap" in obj &&
    typeof (obj as Partial<ReversePixelMapper>).reverseMap === "function" &&
    "getValidity" in obj &&
    typeof (obj as Partial<ReversePixelMapper>).getValidity === "function"
  );
}
