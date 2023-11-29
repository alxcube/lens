import type { ResampleFilter } from "./ResampleFilter";

export function isResampleFilter(
  candidate: unknown
): candidate is ResampleFilter {
  type C = Partial<ResampleFilter>;
  return (
    typeof candidate === "object" &&
    candidate !== null &&
    typeof (candidate as C).getWorkingSupport === "function" &&
    typeof (candidate as C).getWeight === "function"
  );
}
