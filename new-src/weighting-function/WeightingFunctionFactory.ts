import type { WeightingFunction } from "./WeightingFunction";

export interface WeightingFunctionFactory<
  FactoryArgs extends unknown[] = unknown[]
> {
  create(...args: FactoryArgs): WeightingFunction;
}
