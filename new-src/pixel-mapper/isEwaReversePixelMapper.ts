import type { EwaReversePixelMapper } from "./EwaReversePixelMapper";
import { isReversePixelMapper } from "./isReversePixelMapper";

type Candidate = Partial<EwaReversePixelMapper>;
export function isEwaReversePixelMapper(
  obj: unknown
): obj is EwaReversePixelMapper {
  return (
    isReversePixelMapper(obj) &&
    typeof (obj as Candidate).getPartialDerivatives === "function"
  );
}
