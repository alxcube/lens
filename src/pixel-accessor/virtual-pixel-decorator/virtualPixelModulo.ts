/**
 * Floored division of an integer offset by an image extent, as IM
 * VirtualPixelModulo() (cache.c): the remainder is always in
 * [0, extent - 1], also for negative offsets, and the quotient is the index
 * of the tile the offset falls into (-1 for offsets in [-extent, -1]).
 *
 * Not exported from the module barrel.
 *
 * @internal
 * @param offset Integer coordinate.
 * @param extent Image width or height (> 0).
 */
export function virtualPixelModulo(
  offset: number,
  extent: number
): { quotient: number; remainder: number } {
  const quotient = Math.floor(offset / extent);
  // `+ 0` turns -0 (e.g. -extent % extent) into 0.
  const remainder = offset - quotient * extent + 0;
  return { quotient, remainder };
}
