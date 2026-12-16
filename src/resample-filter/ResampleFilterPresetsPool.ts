import type { Pool } from "../pool";
import type { ResampleFilterPreset } from "./ResampleFilterPreset";
import { FilterName } from "./FilterName";

/**
 * Resample filter presets pool key map.
 */
export interface ResampleFilterPresetsPoolKeyMap {
  [FilterName.ROBIDOUX]: ResampleFilterPreset;
  [FilterName.ROBIDOUX_SHARP]: ResampleFilterPreset;
  [FilterName.BOX]: ResampleFilterPreset;
  [FilterName.TRIANGLE]: ResampleFilterPreset;
  [FilterName.HERMITE]: ResampleFilterPreset;
  [FilterName.HANN]: ResampleFilterPreset;
  [FilterName.HAMMING]: ResampleFilterPreset;
  [FilterName.BLACKMAN]: ResampleFilterPreset;
  [FilterName.GAUSSIAN]: ResampleFilterPreset;
  [FilterName.QUADRATIC]: ResampleFilterPreset;
  [FilterName.CUBIC]: ResampleFilterPreset;
  [FilterName.CATROM]: ResampleFilterPreset;
  [FilterName.MITCHELL]: ResampleFilterPreset;
  [FilterName.JINC]: ResampleFilterPreset;
  [FilterName.SINC]: ResampleFilterPreset;
  [FilterName.SINC_FAST]: ResampleFilterPreset;
  [FilterName.KAISER]: ResampleFilterPreset;
  [FilterName.WELCH]: ResampleFilterPreset;
  [FilterName.PARZEN]: ResampleFilterPreset;
  [FilterName.BOHMAN]: ResampleFilterPreset;
  [FilterName.BARTLETT]: ResampleFilterPreset;
  [FilterName.LAGRANGE]: ResampleFilterPreset;
  [FilterName.LANCZOS]: ResampleFilterPreset;
  [FilterName.LANCZOS_SHARP]: ResampleFilterPreset;
  [FilterName.LANCZOS_2]: ResampleFilterPreset;
  [FilterName.LANCZOS_2_SHARP]: ResampleFilterPreset;
  [FilterName.COSINE]: ResampleFilterPreset;
  [FilterName.SPLINE]: ResampleFilterPreset;
  [FilterName.LANCZOS_RADIUS]: ResampleFilterPreset;
  [FilterName.CUBIC_SPLINE]: ResampleFilterPreset;
  [key: FilterName | string]: ResampleFilterPreset;
}

/**
 * Resample filter presets pool.
 */
export type ResampleFilterPresetsPool = Pool<
  ResampleFilterPreset,
  ResampleFilterPresetsPoolKeyMap
>;
