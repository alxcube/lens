import type { ReversePixelMapper } from "./ReversePixelMapper";
import { isReversePixelMapper } from "./ReversePixelMapper";

export type PartialDerivatives = [number, number, number, number];

export interface EwaReversePixelMapper extends ReversePixelMapper {
  readonly isConstantPartialDerivatives: boolean;
  getPartialDerivatives(x: number, y: number): PartialDerivatives;
}

export function isEwaReversePixelMapper(
  obj: unknown
): obj is EwaReversePixelMapper {
  type C = Partial<EwaReversePixelMapper>;
  return (
    isReversePixelMapper(obj) &&
    typeof (obj as C).getPartialDerivatives === "function" &&
    typeof (obj as C).isConstantPartialDerivatives === "boolean"
  );
}
