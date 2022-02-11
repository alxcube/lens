import { DefaultResampleFilter } from "./DefaultResampleFilter";
/**
 * Creates resample filter using filter preset name.
 *
 * @param presetName Name of filter preset.
 * @param [blur=1] X-scale (blur-sharpen).
 * @param [windowSupport=null] Window support, usually equal to support (expert only).
 * @throws {@link InvalidArgument}
 */
export declare function createResampleFilterByPresetName(presetName: string, blur?: number, windowSupport?: number | null): DefaultResampleFilter;
