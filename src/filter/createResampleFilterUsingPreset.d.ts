import { FilterPreset } from "./FilterPreset";
import { DefaultResampleFilter } from "./DefaultResampleFilter";
/**
 * Creates resample filter using filter preset.
 *
 * @param preset Filter preset.
 * @param [blur=1] X-scale (blur-sharpen).
 * @param [windowSupport=null] Window support, usually equal to support (expert only).
 * @throws {@link InvalidArgument}
 */
export declare function createResampleFilterUsingPreset(preset: FilterPreset, blur?: number, windowSupport?: number | null): DefaultResampleFilter;
