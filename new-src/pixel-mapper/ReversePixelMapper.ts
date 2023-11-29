import type { Point } from "../types";

export interface ReversePixelMapper {
  reverseMap(x: number, y: number): Point;

  getValidity(x: number, y: number, scaling?: number): number;
}

export function isReversePixelMapper(obj: unknown): obj is ReversePixelMapper {
  if (typeof obj !== "object" || obj === null) {
    return false;
  }
  type C = Partial<ReversePixelMapper>;
  return (
    typeof (obj as C).reverseMap === "function" &&
    typeof (obj as C).getValidity === "function"
  );
}
