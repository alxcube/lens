import {DistortionOptions} from "./types/DistortionOptions";
import {FilterName} from "./types/FilterName";

const defaultOptions: DistortionOptions = {
    asyncTimeout: 50,

    viewport: null,

    resampler: 'ewa',

    filter: FilterName.ROBIDOUX,

    repage: false,

    matteColor: [0, 0, 0, 0],

    outputScaling: 1,

    imageViewportOffset: null,

    imageBackgroundColor: null,

    imageVirtualPixelMethod: null,

    imageInterpolationMethod: null,
}

export default defaultOptions;