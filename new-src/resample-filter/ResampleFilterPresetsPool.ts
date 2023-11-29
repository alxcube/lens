import type { Pool } from "../pool/Pool";
import type { ResampleFilterPreset } from "./ResampleFilterPreset";
import { FilterName } from "./FilterName";

export interface ResampleFilterPresetsPoolKeyMap {
  [FilterName.ROBIDOUX]: ResampleFilterPreset;
  [FilterName.ROBIDOUX_SHARP]: ResampleFilterPreset;
  [FilterName.BOX]: ResampleFilterPreset;
  [key: FilterName | string]: ResampleFilterPreset;
}

export type ResampleFilterPresetsPool = Pool<
  ResampleFilterPreset,
  ResampleFilterPresetsPoolKeyMap
>;
