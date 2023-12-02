import type {
  GetWeightingFunctionFactoryArgs,
  ResampleFilterFactory,
  WeightingFunctionFactoriesPoolKeyMap,
} from "../../new-src";
import { FakeResampleFilter } from "./FakeResampleFilter";

export class FakeResampleFilterFactory implements ResampleFilterFactory {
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
    blur: number
  ): FakeResampleFilter {
    return new FakeResampleFilter(support, blur);
  }
}
