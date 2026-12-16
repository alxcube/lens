import { perceptibleReciprocal } from "../utils";
import { isResampleFilter } from "./ResampleFilter";
import { isResampleFilterPreset } from "./ResampleFilterPreset";
import type {
  ResampleFilterResolver,
  ResampleFilterResolverOptions,
} from "./ResampleFilterResolver";
import type {
  ResampleFilterPresetsPool,
  ResampleFilterPresetsPoolKeyMap,
} from "./ResampleFilterPresetsPool";
import type { ResampleFilterPreset } from "./ResampleFilterPreset";
import type { ResampleFilter } from "./ResampleFilter";
import type { ResampleFilterFactory } from "./ResampleFilterFactory";

/**
 * Base implementation of ResampleFilterResolver interface.
 */
export class BaseResampleFilterResolver implements ResampleFilterResolver {
  /**
   * BaseResampleFilterResolver constructor.
   *
   * @param filterPresetsPool
   * @param filterFactory
   */
  constructor(
    private readonly filterPresetsPool: ResampleFilterPresetsPool,
    private readonly filterFactory: ResampleFilterFactory
  ) {}

  /**
   * @inheritDoc
   */
  resolve(
    filter:
      | keyof ResampleFilterPresetsPoolKeyMap
      | ResampleFilterPreset
      | ResampleFilter,
    options: ResampleFilterResolverOptions = {}
  ): ResampleFilter {
    if (isResampleFilter(filter)) {
      return filter;
    }
    let preset: ResampleFilterPreset;
    if (isResampleFilterPreset(filter)) {
      preset = filter;
    } else {
      preset = this.filterPresetsPool.get(filter);
    }
    const { blur = 1, windowSupport } = preset;
    const { filterWindowSupport = windowSupport } = options;
    // IM "filter:blur" multiplies the filter's own blur (e.g. LanczosSharp's).
    const filterBlur =
      options.filterBlur === undefined ? blur : blur * options.filterBlur;
    let scale = preset.scale;
    // IM AcquireResizeFilter() divides the window's first zero crossing by the
    // window support ("filter:win-support"), so a window support override
    // rescales the window. preset.scale is already divided by the preset's
    // own window support.
    const presetWindowSupport = windowSupport ?? preset.support;
    if (
      filterWindowSupport !== undefined &&
      filterWindowSupport !== presetWindowSupport
    ) {
      scale =
        scale *
        presetWindowSupport *
        perceptibleReciprocal(filterWindowSupport);
    }
    return this.filterFactory.create(
      preset.filterFunctionFactory,
      preset.filterFunctionFactoryArgs,
      preset.windowFunctionFactory,
      preset.windowFunctionFactoryArgs,
      preset.support,
      scale,
      filterBlur,
      filterWindowSupport
    );
  }
}
