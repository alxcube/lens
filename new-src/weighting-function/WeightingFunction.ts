export interface WeightingFunction {
  /**
   * Filter function used in ResampleFilter.
   *
   * @param x
   * @param support
   * @param windowSupport
   */
  (x: number, support: number, windowSupport: number): number;
}
