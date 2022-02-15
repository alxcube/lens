import ImageAdapterMock from "../ mocks/ImageAdapterMock";
import {distort, AffineProjectionFactory, Arc, Distortion, ImageAdapter} from "../../src/index";

describe('distort() function', () => {
    let image: ImageAdapter<ImageAdapterMock>;

    beforeEach(() => {
        image = ImageAdapterMock.create(10, 10);
    });

    it ('Should accept image adapter, distortion name, distortion arguments an distortion options as ' +
        'arguments and return promise of DistortionResult', () => {
        return distort<ImageAdapterMock>(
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

        return distort<ImageAdapterMock>(
            image,
            distortion,
            {}
        ).then(result => {
            expect(result.image).toBeInstanceOf(ImageAdapterMock);
            expect(result.distortion).toBe(distortion);
        });
    });
});