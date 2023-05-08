import type { FilterPreset } from "./FilterPreset";

/**
 * Type guard fot filter preset.
 *
 * @param obj
 *
 * @category Resample Filter
 * @public
 */
export function isFilterPreset(obj: unknown): obj is FilterPreset {
  if (typeof obj !== "object" || obj === null) {
    return false;
  }
  const candidate = obj as Partial<FilterPreset>;
  return (
    "filterFunctionFactory" in candidate &&
    typeof candidate.filterFunctionFactory === "string" &&
    "filterFunctionFactoryArgs" in candidate &&
    Array.isArray(candidate.filterFunctionFactoryArgs) &&
    "windowFunctionFactory" in candidate &&
    typeof candidate.windowFunctionFactory === "string" &&
    "windowFunctionFactoryArgs" in obj &&
    Array.isArray(candidate.windowFunctionFactoryArgs) &&
    "support" in candidate &&
    typeof candidate.support === "number" &&
    "scale" in candidate &&
    typeof candidate.scale === "number"
  );
}
