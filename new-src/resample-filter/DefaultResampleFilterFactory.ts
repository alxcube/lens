import type {
  GetWeightingFunctionFactoryArgs,
  WeightingFunctionFactoriesPool,
  WeightingFunctionFactoriesPoolKeyMap,
} from "../weighting-function/WeightingFunctionFactoriesPool";
import { DefaultResampleFilter } from "./DefaultResampleFilter";
import type { ResampleFilterFactory } from "./ResampleFilterFactory";

export class DefaultResampleFilterFactory implements ResampleFilterFactory {
  constructor(
    private readonly weightingFunctionFactoriesPool: WeightingFunctionFactoriesPool
  ) {}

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
    blur = 1,
    windowSupport?: number
  ): DefaultResampleFilter {
    const filterFunctionFactory =
      this.weightingFunctionFactoriesPool.get(filterFunctionName);
    const filterFunction = filterFunctionFactory.create(
      ...filterFunctionFactoryArgs
    );
    const windowFunctionFactory = this.weightingFunctionFactoriesPool.get(
      windowFunctionFactoryName
    );
    const windowFunction = windowFunctionFactory.create(
      ...windowFunctionFactoryArgs
    );
    return new DefaultResampleFilter(
      filterFunction,
      windowFunction,
      support,
      scale,
      blur,
      windowSupport
    );
  }
}
