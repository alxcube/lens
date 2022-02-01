import Point from "../../../src/resampler/Point";
import ImageAdapterMock from "../../ mocks/ImageAdapterMock";
import ReversePixelMapperMock from "../../ mocks/ReversePixelMapperMock";
import Spy = jasmine.Spy;
import expectToBeColor from "../../heplers/expectToBeColor";

describe('Point resampler class', () => {
    let image: ImageAdapterMock;
    let pixelMapper: ReversePixelMapperMock;
    let resampler: Point;

    beforeEach(() => {
        image = ImageAdapterMock.create(100, 50);
        pixelMapper = ReversePixelMapperMock.create();
        resampler = new Point(image, pixelMapper);
    });

    describe('Point.setScaling(), Point.getScaling()', () => {
        it ('Should set and get output scaling respectively', () => {
            resampler.setScaling(1);
            expect(resampler.getScaling()).toBe(1);
            resampler.setScaling(0.05);
            expect(resampler.getScaling()).toBe(0.05);
        });
    });

    describe('Point.getResampledColor()', () => {
        it ('Should return color for given destination image coordinates', () => {
            for (let x = 0; x < 10; x++) {
                for (let y = 0; y < 10; y ++) {
                    let color = resampler.getResampledColor(x, y);
                    expectToBeColor(color);
                }
            }
        });

        it ('Should call ImageAdapterInterface.getInterpolatedPixelColor()', () => {
            resampler.getResampledColor(0, 0);
            expect(image.getInterpolatedPixelColor).toHaveBeenCalled();
        });

        it (
            'Should call ReversePixelMapperInterface.getValidity(), ReversePixelMapperInterface.reverseMap() ' +
            'with x and y added 0.5 and multiplied by scaling',
            () => {
                [0.5, 1, 2, 5].forEach(scaling => {
                    const x = 0, y = 0;
                    resampler.setScaling(scaling);
                    resampler.getResampledColor(x, y);
                    const expectX = (x + 0.5) * scaling;
                    const expectY = (y + 0.5) * scaling;
                    expect(pixelMapper.getValidity).toHaveBeenCalledWith(expectX, expectY, scaling);
                    expect(pixelMapper.reverseMap).toHaveBeenCalledWith(expectX, expectY);
                });
            }
        );

        it (
            'Should not call ReversePixelMapperInterface.reverseMap() when validity is <= 0', () => {
                [-1, 0].forEach(validity => {
                    (pixelMapper.getValidity as Spy).and.returnValue(validity);
                    const matteColor = resampler.getResampledColor(0, 0);
                    expectToBeColor(matteColor);
                    expect(pixelMapper.getValidity).toHaveBeenCalled();
                    expect(pixelMapper.reverseMap).not.toHaveBeenCalled();
                });
            }
        )
    });
});