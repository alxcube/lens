import type { Point } from "./Point";

export function isPoint(candidate: unknown): candidate is Point {
  return (
    Array.isArray(candidate) &&
    typeof candidate[0] === "number" &&
    typeof candidate[1] === "number"
  );
}
