import {testReexportsIntegrity} from "../../heplers/testReexportsIntegrity";
import * as resampler from '../../../src/resampler';

describe('resampler submodule reexports', () => {
    testReexportsIntegrity(resampler, {
        classes: [
            'EllipticalWeightedAverage',
            'Point',
        ]
    });
});