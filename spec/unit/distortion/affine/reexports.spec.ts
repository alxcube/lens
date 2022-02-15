import {testReexportsIntegrity} from "../../../heplers/testReexportsIntegrity";
import * as affine from '../../../../src/distortion/affine';

describe('affine submodule reexports', () => {
    testReexportsIntegrity(affine, {
        functions: [
            'AffineFactory',
            'applyAffineMatrix',
            'invertAffineMatrix',
            'AffineProjectionFactory'
        ],

        classes: [
            'Affine'
        ]
    });
});