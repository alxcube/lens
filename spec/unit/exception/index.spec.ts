import {testReexportsIntegrity} from "../../heplers/testReexportsIntegrity";
import * as exception from '../../../src/exception';

describe('exception submodule reexports', () => {
    testReexportsIntegrity(exception, {
        classes: [
            'InvalidArgument',
            'InvalidArgumentsLength',
            'InvalidMethodCall',
            'LensException',
            'NotImplemented',
            'UnsolvableMatrix',
            'NotFound',
            'ReservedName'
        ]
    });
});