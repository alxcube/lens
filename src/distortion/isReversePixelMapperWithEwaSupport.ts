import type { ReversePixelMapperWithEwaSupport } from "./ReversePixelMapperWithEwaSupport";
import { isReversePixelMapper } from "./isReversePixelMapper";

/**
 * Checks if object implements ReversePixelMapperWithEwaSupport interface.
 *
 * @param obj
 *
 * @category Reverse Pixel Mapper
 * @public
 */
export function isReversePixelMapperWithEwaSupport(
  obj: unknown
): obj is ReversePixelMapperWithEwaSupport {
  return (
    (isReversePixelMapper(obj) as boolean) &&
    "hasConstantPartialDerivatives" in
      (obj as Partial<ReversePixelMapperWithEwaSupport>) &&
    typeof (obj as Partial<ReversePixelMapperWithEwaSupport>)
      .hasConstantPartialDerivatives === "boolean" &&
    "getPartialDerivatives" in
      (obj as Partial<ReversePixelMapperWithEwaSupport>) &&
    typeof (obj as Partial<ReversePixelMapperWithEwaSupport>)
      .getPartialDerivatives === "function"
  );
}
