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
  [key: FilterName | string]: ResampleFilterPreset;
}

/**
 * Resample filter presets pool.
 */
export type ResampleFilterPresetsPool = Pool<
  ResampleFilterPreset,
  ResampleFilterPresetsPoolKeyMap
>;
