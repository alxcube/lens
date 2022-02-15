import {testReexportsIntegrity} from "../../heplers/testReexportsIntegrity";
import * as image from '../../../src/image';

describe('image submodule reexports', () => {
    testReexportsIntegrity(image, {
        functions: [
            'bindImageAdapterFactory',
            'isImageAdapter',
            'isViewportLiteral',
            'resolveImageAdapter',
            'unbindImageAdapterFactory',
        ],

        classes: [
            'AbstractImageAdapter',
            'Canvas',
            'Viewport',
        ],

        enums: [
            'InterpolationMethod',
            'VirtualPixelMethod',
        ]
    });
});