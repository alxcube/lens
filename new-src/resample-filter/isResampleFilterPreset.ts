import type { ResampleFilterPreset } from "./ResampleFilterPreset";

export function isResampleFilterPreset(
  candidate: unknown
): candidate is ResampleFilterPreset {
  type C = Partial<ResampleFilterPreset>;
  return (
    typeof candidate === "object" &&
    candidate !== null &&
    typeof (candidate as C).filterFunctionFactory === "string" &&
    Array.isArray((candidate as C).filterFunctionFactoryArgs) &&
    typeof (candidate as C).windowFunctionFactory === "string" &&
    Array.isArray((candidate as C).windowFunctionFactoryArgs) &&
    typeof (candidate as C).support === "number" &&
    typeof (candidate as C).scale === "number"
  );
}
