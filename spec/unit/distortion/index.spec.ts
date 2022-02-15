import {testReexportsIntegrity} from "../../heplers/testReexportsIntegrity";
import * as distortion from '../../../src/distortion';

describe('distortion submodule reexports', () => {
    testReexportsIntegrity(distortion, {
        functions: [
            'AffineFactory',
            'AffineProjectionFactory',
            'ArcFactory',
            'applyAffineMatrix',
            'applyPerspectiveMatrix',
            'getDistortionFactory',
            'invertAffineMatrix',
            'invertPerspectiveMatrix',
            'isRegisteredDistortionName',
            'isReservedDistortionName',
            'isReversePixelMapper',
            'isReversePixelMapperWithBestFit',
            'isReversePixelMapperWithEwaSupport',
            'PerspectiveFactory',
            'PerspectiveProjectionFactory',
            'registerDistortionFactory',
            'resolveDistortion',
            'unregisterDistortionFactory',
        ],

        classes: [
            'Affine',
            'Arc',
            'DistortionProcessor',
            'Perspective',
        ],

        enums: [
            'Distortion'
        ]
    });
});