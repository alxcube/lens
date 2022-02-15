import {testReexportsIntegrity} from "../../../heplers/testReexportsIntegrity";
import * as arc from '../../../../src/distortion/arc';

describe('arc submodule reexports', () => {
    testReexportsIntegrity(arc, {
        functions: [
            'ArcFactory'
        ],

        classes: [
            'Arc'
        ]
    });
});