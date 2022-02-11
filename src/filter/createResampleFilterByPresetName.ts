import {DefaultResampleFilter} from "./DefaultResampleFilter";
import {get as getFilterPreset} from "./presetsRegistry";
import {createResampleFilterUsingPreset} from "./createResampleFilterUsingPreset";

/**
 * Creates resample filter using filter preset name.
 *
 * @param presetName Name of filter preset.
 * @param [blur=1] X-scale (blur-sharpen).
 * @param [windowSupport=null] Window support, usually equal to support (expert only).
 * @throws {@link InvalidArgument}
 */
export function createResampleFilterByPresetName(
    presetName: string,
    blur: number = 1,
    windowSupport: number | null = null
): DefaultResampleFilter {
    const preset = getFilterPreset(presetName);
    return createResampleFilterUsingPreset(preset, blur, windowSupport);
}