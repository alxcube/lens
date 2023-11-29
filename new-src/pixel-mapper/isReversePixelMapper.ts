import type { ReversePixelMapper } from "./ReversePixelMapper";

type Candidate = Partial<ReversePixelMapper>;
export function isReversePixelMapper(obj: unknown): obj is ReversePixelMapper {
  if (typeof obj !== "object" || obj === null) {
    return false;
  }
  obj = obj as Partial<ReversePixelMapper>;
  return (
    typeof (obj as Candidate).reverseMap === "function" &&
    typeof (obj as Candidate).getValidity === "function"
  );
}
