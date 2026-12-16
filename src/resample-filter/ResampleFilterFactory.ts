import type {
  GetWeightingFunctionFactoryArgs,
  WeightingFunctionFactoriesPoolKeyMap,
} from "../weighting-function";
import type { ResampleFilter } from "./ResampleFilter";

/**
 * ResampleFilterFactory interface.
 */
export interface ResampleFilterFactory {
  /**
   * Returns ResampleFilter.
   *
   * @param filterFunctionName
   * @param filterFunctionFactoryArgs
   * @param windowFunctionFactoryName
   * @param windowFunctionFactoryArgs
   * @param support
   * @param scale
   * @param blur
   * @param windowSupport
   */
  create<
    F extends keyof WeightingFunctionFactoriesPoolKeyMap | string,
    W extends keyof WeightingFunctionFactoriesPoolKeyMap | string,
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
