import type { BestFitReversePixelMapper } from "./BestFitReversePixelMapper";
import { isReversePixelMapper } from "./isReversePixelMapper";

type Candidate = Partial<BestFitReversePixelMapper>;

export function isBestFitReversePixelMapper(
  obj: unknown
): obj is BestFitReversePixelMapper {
  return (
    isReversePixelMapper(obj) &&
    typeof (obj as Candidate).getBestFitViewport === "function"
  );
}
