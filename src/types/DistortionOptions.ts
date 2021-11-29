import type Viewport from "../image/Viewport";
import type ResamplerInterface from "../resampler/ResamplerInterface";
import type FilterInterface from "../filter/FilterInterface";
import {Color} from "./Color";
import type {FilterName} from "./FilterName";
import VirtualPixelMethod from "../image/VirtualPixelMethod";
import InterpolationMethod from "../image/InterpolationMethod";

export type DistortionOptions = {
    asyncTimeout: number;

    viewport: Viewport|'bestFit'|true|null;

    resampler: 'point'|'ewa'|true|ResamplerInterface;

    filter: string|FilterName|FilterInterface;

    repage: boolean|[number, number];

    matteColor: Color;

    outputScaling: number;

    imageViewportOffset: [number, number]|null,

    imageBackgroundColor: Color|null,

    imageVirtualPixelMethod: VirtualPixelMethod|null,

    imageInterpolationMethod: InterpolationMethod|null
}