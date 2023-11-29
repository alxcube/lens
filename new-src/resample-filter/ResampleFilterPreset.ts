import type { WeightingFunctionFactoriesPoolKeyMap } from "../weighting-function";

export interface ResampleFilterPreset {
  filterFunctionFactory: keyof WeightingFunctionFactoriesPoolKeyMap | string;
  filterFunctionFactoryArgs: number[];
  windowFunctionFactory: keyof WeightingFunctionFactoriesPoolKeyMap | string;
  windowFunctionFactoryArgs: number[];
  support: number;
  scale: number;
  blur?: number;
  windowSupport?: number;
}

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
