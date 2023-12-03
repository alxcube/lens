import type { WeightingFunction } from "./WeightingFunction";

/**
 * Weighting function factory interface.
 */
export interface WeightingFunctionFactory<
  FactoryArgs extends unknown[] = unknown[]
> {
  /**
   * Creates weighting function.
   *
   * @param args
   */
  create(...args: FactoryArgs): WeightingFunction;
}
