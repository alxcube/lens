import type Viewport from "../image/Viewport";
import type ResamplerInterface from "../resampler/ResamplerInterface";
import type FilterInterface from "../filter/FilterInterface";
import { Color } from "./Color";
import type { FilterName } from "./FilterName";
import VirtualPixelMethod from "../image/VirtualPixelMethod";
import InterpolationMethod from "../image/InterpolationMethod";
import type { FilterPreset } from "./FilterPreset";
export declare type DistortionOptions = {
    asyncTimeout: number;
    viewport: Viewport | 'bestFit' | true | null | {
        x1: number;
        y1: number;
        x2: number;
        y2: number;
    };
    resampler: 'point' | 'ewa' | boolean | ResamplerInterface;
    filter: string | FilterName | FilterInterface | FilterPreset;
    repage: boolean | [number, number];
    matteColor: Color;
    outputScaling: number;
    imageViewportOffset: [number, number] | null;
    imageBackgroundColor: Color | null;
    imageVirtualPixelMethod: VirtualPixelMethod | null;
    imageInterpolationMethod: InterpolationMethod | null;
};
