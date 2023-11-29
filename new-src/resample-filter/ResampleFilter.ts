/**
 * Resample filter interface.
 *
 * @see https://www.imagemagick.org/Usage/filter/#filter Resampling Filters at ImageMagick docs
 *
 * @category Resample Filter
 * @public
 */
export interface ResampleFilter {
  /**
   * Returns filter practical working support.
   */
  getWorkingSupport(): number;

  /**
   * @param x
   */
  getWeight(x: number): number;
}

export function isResampleFilter(
  candidate: unknown
): candidate is ResampleFilter {
  type C = Partial<ResampleFilter>;
  return (
    typeof candidate === "object" &&
    candidate !== null &&
    typeof (candidate as C).getWorkingSupport === "function" &&
    typeof (candidate as C).getWeight === "function"
  );
}
