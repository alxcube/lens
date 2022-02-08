/**
 * Filter function used in filter object.
 */
export type WeightingFunction = (x?: number, support?: number, windowSupport?: number) => number;