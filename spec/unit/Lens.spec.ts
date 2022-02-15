import ImageAdapterMock from "../ mocks/ImageAdapterMock";
import {AffineProjectionFactory, Arc, Distortion, ImageAdapter, Lens} from "../../src/index";

describe('Lens class', () => {
    describe('Lens() constructor', () => {
        it ('Should accept options object and merge it with default options', () => {
            const options = {
                asyncTimeout: 501,
            };

            const lens = new Lens(options);

            expect(lens.defaultOptions.asyncTimeout).toBe(501);
            expect(lens.defaultOptions.resampler).toBe('ewa');
        });
    });

    let instance: Lens;
    let image: ImageAdapter<ImageAdapterMock>;

    beforeEach(() => {
        instance = new Lens();
        image = ImageAdapterMock.create(10, 10);
    });

    describe('Lens.distort() method', () => {
        it ('Should accept image adapter, distortion name, distortion arguments an distortion options as ' +
        'arguments and return promise of DistortionResult', () => {
            return instance.distort<ImageAdapterMock>(
                image,
                Distortion.ARC,
                [90],
                {}
            ).then(result => {
                expect(result.image).toBeInstanceOf(ImageAdapterMock);
                expect(result.distortion).toBeInstanceOf(Arc);
            });
        });

        it ('Should accept image adapter, reverse pixel mapper (distortion instance) and return promise of DistortionResult', () => {
            const distortion = AffineProjectionFactory([1, 0, 0, 1, 0, 0])

            return instance.distort<ImageAdapterMock>(
                image,
                distortion,
                {}
            ).then(result => {
                expect(result.image).toBeInstanceOf(ImageAdapterMock);
                expect(result.distortion).toBe(distortion);
            });
        });
    });
});