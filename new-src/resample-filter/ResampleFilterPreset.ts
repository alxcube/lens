import type { WeightingFunctionFactoriesPoolKeyMap } from "../weighting-function/WeightingFunctionFactoriesPool";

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
