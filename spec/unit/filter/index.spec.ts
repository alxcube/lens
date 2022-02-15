import {testReexportsIntegrity} from "../../heplers/testReexportsIntegrity";
import * as filter from '../../../src/filter';

describe('filter submodule reexports', () => {
    testReexportsIntegrity(filter, {
        functions: [
            'createResampleFilterByPresetName',
            'createResampleFilterUsingPreset',
            'getFilterPreset',
            'isFilterPreset',
            'isResampleFilter',
            'isReservedFilterPresetName',
            'isRegisteredFilterPresetName',
            'registerFilterPreset',
            'unregisterFilterPreset',
        ],

        classes: [
            'DefaultResampleFilter',
        ],

        enums: [
            'FilterName',
        ]
    });
});