import {testReexportsIntegrity} from "../../../heplers/testReexportsIntegrity";
import * as perspective from '../../../../src/distortion/perspective';

describe('perspective submodule reexports', () => {
    testReexportsIntegrity(perspective, {
        functions: [
            'PerspectiveFactory',
            'applyPerspectiveMatrix',
            'invertPerspectiveMatrix',
            'PerspectiveProjectionFactory'
        ],

        classes: [
            'Perspective'
        ]
    });
});