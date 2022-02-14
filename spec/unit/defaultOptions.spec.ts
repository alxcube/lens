import {defaultOptions, FilterName, InterpolationMethod, VirtualPixelMethod} from "../../src/index";

describe('Default distortion options object', () => {
    describe('asyncTimeout', () => {
        it ('Should be 50', () => {
            expect(defaultOptions.asyncTimeout).toBe(50);
        });
    });

    describe('viewport', () => {
        it ('Should be null', () => {
            expect(defaultOptions.viewport).toBeNull();
        });
    });

    describe('resampler', () => {
        it (`Should be 'ewa'`, () => {
            expect(defaultOptions.resampler).toBe('ewa');
        });
    });

    describe('filter', () => {
        it (`Should be FilterName.ROBIDOUX`, () => {
            expect(defaultOptions.filter).toBe(FilterName.ROBIDOUX);
        });
    });

    describe('filterBlur', () => {
        it (`Should be 1`, () => {
            expect(defaultOptions.filterBlur).toBe(1);
        });
    });

    describe('filterWindowSupport', () => {
        it (`Should be null`, () => {
            expect(defaultOptions.filterWindowSupport).toBeNull();
        });
    });

    describe('repage', () => {
        it (`Should be false`, () => {
            expect(defaultOptions.repage).toBeFalse();
        });
    });

    describe('matteColor', () => {
        it (`Should be transparent ([0, 0, 0, 0])`, () => {
            expect(defaultOptions.matteColor).toEqual([0, 0, 0, 0]);
        });
    });

    describe('outputScaling', () => {
        it (`Should be 1`, () => {
            expect(defaultOptions.outputScaling).toBe(1);
        });
    });

    describe('imageViewportOffset', () => {
        it (`Should be null`, () => {
            expect(defaultOptions.imageViewportOffset).toBeNull();
        });
    });

    describe('imageBackgroundColor', () => {
        it (`Should be null`, () => {
            expect(defaultOptions.imageBackgroundColor).toBeNull();
        });
    });

    describe('imageVirtualPixelMethod', () => {
        it (`Should be VirtualPixelMethod.TRANSPARENT`, () => {
            expect(defaultOptions.imageVirtualPixelMethod).toBe(VirtualPixelMethod.TRANSPARENT);
        });
    });

    describe('imageInterpolationMethod', () => {
        it (`Should be InterpolationMethod.AVERAGE`, () => {
            expect(defaultOptions.imageInterpolationMethod).toBe(InterpolationMethod.AVERAGE);
        });
    });
});