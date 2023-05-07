/**
 * Filter function used in filter object.
 *
 * @category Filter Weighting Function
 */
export type WeightingFunction = (
  x?: number,
  support?: number,
  windowSupport?: number
) => number;
