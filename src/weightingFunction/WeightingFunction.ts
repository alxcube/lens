/**
 * Filter function used in filter object.
 *
 * @category Filter Weighting Function
 * @public
 */
export type WeightingFunction = (
  x?: number,
  support?: number,
  windowSupport?: number
) => number;
