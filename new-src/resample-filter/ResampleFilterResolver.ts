import type { ResampleFilterPresetsPoolKeyMap } from "./ResampleFilterPresetsPool";
import type { ResampleFilterPreset } from "./ResampleFilterPreset";
import type { ResampleFilter } from "./ResampleFilter";

export interface ResampleFilterResolverOptions {
  /**
   * Resample filter blur. Only used for filter presets.
   * @default 1
   */
  filterBlur?: number;

  /**
   * Filter window support. Only used for filter presets.
   */
  filterWindowSupport?: number;
}

export interface ResampleFilterResolver {
  resolve(
    filter:
      | keyof ResampleFilterPresetsPoolKeyMap
      | ResampleFilterPreset
      | ResampleFilter,
    options: ResampleFilterResolverOptions
  ): ResampleFilter;
}
