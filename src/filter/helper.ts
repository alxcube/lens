import {DefaultResampleFilter} from "./DefaultResampleFilter";
import {FilterPreset} from './FilterPreset';
import {get as getFilterPreset} from './presetsRegistry';
import {createWeightingFunction} from "../weightingFunction/helper";

/**
 * Creates resample filter using filter preset.
 *
 * @param preset Filter preset.
 * @param [blur=1] X-scale (blur-sharpen).
 * @param [windowSupport=null] Window support, usually equal to support (expert only).
 * @throws {@link InvalidArgument}
 */
export function createResampleFilterUsingPreset(
    preset: FilterPreset,
    blur: number = 1,
    windowSupport: number | null = null
): DefaultResampleFilter {
    return new DefaultResampleFilter(
        createWeightingFunction(preset.filterFunctionFactory, preset.filterFunctionFactoryArgs),
        createWeightingFunction(preset.windowFunctionFactory, preset.windowFunctionFactoryArgs),
        preset.support,
        preset.scale,
        blur,
        windowSupport
    );
}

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