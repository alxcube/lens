import type { ResampleFilterPresetsPoolKeyMap } from "./ResampleFilterPresetsPool";
import type { ResampleFilterPreset } from "./ResampleFilterPreset";
import type { ResampleFilter } from "./ResampleFilter";

/**
 * ResampleFilterResolver options.
 */
export interface ResampleFilterResolverOptions {
  /**
   * Resample filter blur factor. Only used for filter presets. Multiplies the
   * preset's own `blur`, as ImageMagick's `-define filter:blur` does.
   * @default 1
   */
  filterBlur?: number;

  /**
   * Filter window support. Only used for filter presets. Replaces the
   * preset's window support and rescales the window function, as
   * ImageMagick's `-define filter:win-support` does.
   */
  filterWindowSupport?: number;
}

/**
 * ResampleFilter resolver interface.
 */
export interface ResampleFilterResolver {
  /**
   * Resolves resample filter.
   *
   * @param filter
   * @param options
   */
  resolve(
    filter:
      | keyof ResampleFilterPresetsPoolKeyMap
      | ResampleFilterPreset
      | ResampleFilter,
    options?: ResampleFilterResolverOptions
  ): ResampleFilter;
}
