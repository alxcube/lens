import type {
  GetWeightingFunctionFactoryArgs,
  WeightingFunctionFactoriesPoolKeyMap,
} from "../weighting-function/WeightingFunctionFactoriesPool";
import type { ResampleFilter } from "./ResampleFilter";

export interface ResampleFilterFactory {
  create<
    F extends keyof WeightingFunctionFactoriesPoolKeyMap | string,
    W extends keyof WeightingFunctionFactoriesPoolKeyMap | string
  >(
    filterFunctionName: F,
    filterFunctionFactoryArgs: GetWeightingFunctionFactoryArgs<F>,
    windowFunctionFactoryName: W,
    windowFunctionFactoryArgs: GetWeightingFunctionFactoryArgs<W>,
    support: number,
    scale: number,
    blur: number,
    windowSupport?: number
  ): ResampleFilter;
}
