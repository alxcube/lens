import * as exception from '../../../src/exception';

describe('Exception reexports', () => {
    [
        'InvalidArgument',
        'InvalidArgumentsLength',
        'InvalidMethodCall',
        'LensException',
        'NotImplemented',
        'UnsolvableMatrix'
    ].forEach(exceptionName => {
        it (`Should reexport ${exceptionName} exception class`, () => {
            // @ts-ignore
            expect(typeof exception[exceptionName]).toBe('function');
        });
    });
});