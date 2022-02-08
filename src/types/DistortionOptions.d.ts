import type Viewport from "../image/Viewport";
import type ResampleFilter from "../filter/ResampleFilter";
import { Color } from "./Color";
import type { FilterName } from "../filter/FilterName";
import VirtualPixelMethod from "../image/VirtualPixelMethod";
import InterpolationMethod from "../image/InterpolationMethod";
import type { FilterPreset } from "../filter/FilterPreset";
/**
 * Distortion options.
 */
export declare type DistortionOptions = {
    /**
     * Time in milliseconds after which further pixel processing will be delayed.
     * Default value: 50.
     */
    asyncTimeout: number;
    /**
     * Destination image viewport option.
     * * When set to {@link Viewport} object or plain object with corresponding x1, y1, x2, y2 props, output image will
     *  have that viewport.
     * * When set to 'bestFit' string or boolean true, best-fit viewport will be used if possible.
     * * When set to null or omitted, source image viewport will be used.
     *
     * Default value: null
     */
    viewport: Viewport | 'bestFit' | true | null | {
        x1: number;
        y1: number;
        x2: number;
        y2: number;
    };
    /**
     * Resampler option.
     * * When set to 'ewa' or boolean true or omitted, Elliptical Weighted Average resampler will be used.
     * * When set to 'point' or boolean false, simple Point resampler will be used (no resampling actually).
     *
     * Default value: 'ewa'
     */
    resampler: 'point' | 'ewa' | boolean;
    /**
     * Resample filter.
     * * When set to string, including {@link FilterName} constants, corresponding (previously registered filter preset)
     *  will be used.
     * * When set to object, implementing {@link ResampleFilter}, that object will be used.
     * * When set to {@link FilterPreset} object, filter will be resolved from that preset and used.
     *
     * Default value: {@link FilterName.ROBIDOUX}
     */
    filter: string | FilterName | ResampleFilter | FilterPreset;
    /**
     * Resample filter blur. Default value: 1
     */
    filterBlur: number;
    /**
     * Resample filter window support. Default value: null
     */
    filterWindowSupport: number | null;
    /**
     * When set to true, image's virtual viewport offset will be set to (0, 0) after distortion. When set to array [x, y],
     * image's cirtual viewport offset will be set to (x, y). When set to false, viewport offset stays untouched.
     *
     * Default value: false.
     */
    repage: boolean | [number, number];
    /**
     * Matte color. Used for invalid pixel mappings, for which no real color can be calculated from source image.
     *
     * Default value: [0, 0, 0, 0] (transparent).
     */
    matteColor: Color;
    /**
     * Output scaling factor for supersampling. Must be >= 1.
     *
     * Default value: 1.
     */
    outputScaling: number;
    /**
     * Source image viewport offset. May impact on pixel mapping calculation.
     *
     * Default value: null.
     */
    imageViewportOffset: [number, number] | null;
    /**
     * Image background color. May be used as virtual pixel color or interpolation color.
     *
     * Default value: [0, 0, 0, 0] (transparent).
     */
    imageBackgroundColor: Color | null;
    /**
     * Virtual pixel method for mappings outside of image bounds.
     *
     * Default value: {@link VirtualPixelMethod.TRANSPARENT}
     *
     * @see {@link https://www.imagemagick.org/Usage/misc/#virtual-pixel Virtual pixel details} at ImageMagick docs.
     */
    imageVirtualPixelMethod: VirtualPixelMethod | null;
    /**
     * Default color interpolation method for image.
     *
     * Default value: {@link InterpolationMethod.AVERAGE}
     */
    imageInterpolationMethod: InterpolationMethod | null;
};
