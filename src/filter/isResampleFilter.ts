import type { ResampleFilter } from "./ResampleFilter";

/**
 * Type guard for {@link ResampleFilter}
 *
 * @param obj
 *
 * @category Resample Filter
 * @public
 */
export function isResampleFilter(obj: unknown): obj is ResampleFilter {
  return (
    typeof obj === "object" &&
    obj !== null &&
    "getWorkingSupport" in obj &&
    typeof (obj as Partial<ResampleFilter>).getWorkingSupport === "function" &&
    "getWeight" in obj &&
    typeof (obj as Partial<ResampleFilter>).getWeight === "function"
  );
}
