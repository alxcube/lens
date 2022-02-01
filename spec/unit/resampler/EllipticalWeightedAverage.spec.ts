import EllipticalWeightedAverage from "../../../src/resampler/EllipticalWeightedAverage";
import ImageAdapterMock from "../../ mocks/ImageAdapterMock";
import ResampleFilterMock from "../../ mocks/ResampleFilterMock";
import ReversePixelMapperMock from "../../ mocks/ReversePixelMapperMock";
import {InvalidArgument} from "../../../src";
import Spy = jasmine.Spy;
import expectToBeColor from "../../heplers/expectToBeColor";

describe('EllipticalWeightedAverage resampler class', () => {
    let image: ImageAdapterMock;
    let filter: ResampleFilterMock;
    let pixelMapper: ReversePixelMapperMock;
    let resampler: EllipticalWeightedAverage;

    beforeEach(() => {
        image = ImageAdapterMock.create(100, 50);
        filter = ResampleFilterMock.create();
        pixelMapper = ReversePixelMapperMock.create();
        resampler = new EllipticalWeightedAverage(image, pixelMapper, filter);
    });

    describe('EllipticalWeightedAverage.weightLookupTable', () => {
        it ('Should be number[1024]', () => {
            expect(Array.isArray(resampler.weightLookupTable)).toBeTrue();
            expect(resampler.weightLookupTable.length).toBe(1024);
            resampler.weightLookupTable.forEach(item => expect(typeof item).toBe('number'));
        });
    });

    describe('EllipticalWeightedAverage constructor', () => {
        it ('Should throw InvalidArgument when passed pixelMapper without getPartialDerivatives() method', () => {
            // @ts-ignore
            pixelMapper.getPartialDerivatives = null;
            expect(() => new EllipticalWeightedAverage(image, pixelMapper, filter)).toThrowError(InvalidArgument);
        });
    });

    describe('EllipticalWeightedAverage.setScaling(), EllipticalWeightedAverage.getScaling()', () => {
        it ('Should set and get output scaling respectively', () => {
            resampler.setScaling(1);
            expect(resampler.getScaling()).toBe(1);
            resampler.setScaling(0.05);
            expect(resampler.getScaling()).toBe(0.05);
        });
    });

    describe('EllipticalWeightedAverage.getResampledColor()', () => {
        it ('Should return color for given destination image coordinates', () => {
            for (let x = 0; x < 10; x++) {
                for (let y = 0; y < 10; y ++) {
                    let color = resampler.getResampledColor(x, y);
                    expectToBeColor(color);
                }
            }
        });

        it ('Should call ImageAdapterInterface.getPixelColor()', () => {
            resampler.getResampledColor(0, 0);
            expect(image.getPixelColor).toHaveBeenCalled();
        });

        it (
            'Should call ReversePixelMapperInterface.getValidity(), ReversePixelMapperInterface.reverseMap(), ' +
            'ReversePixelMapperInterface.getPartialDerivatives() with x and y added 0.5 and multiplied by scaling',
            () => {
                [0.5, 1, 2, 5].forEach(scaling => {
                    const x = 0, y = 0;
                    resampler.setScaling(scaling);
                    resampler.getResampledColor(x, y);
                    const expectX = (x + 0.5) * scaling;
                    const expectY = (y + 0.5) * scaling;
                    expect(pixelMapper.getValidity).toHaveBeenCalledWith(expectX, expectY, scaling);
                    expect(pixelMapper.reverseMap).toHaveBeenCalledWith(expectX, expectY);
                    expect(pixelMapper.getPartialDerivatives).toHaveBeenCalledWith(expectX, expectY);
                });
            }
        );

        it (
            'Should not call ReversePixelMapperInterface.reverseMap() and ' +
            'ReversePixelMapperInterface.getPartialDerivatives() when validity is <= 0', () => {
                [-1, 0].forEach(validity => {
                    (pixelMapper.getValidity as Spy).and.returnValue(validity);
                    const matteColor = resampler.getResampledColor(0, 0);
                    expectToBeColor(matteColor);
                    expect(pixelMapper.getValidity).toHaveBeenCalled();
                    expect(pixelMapper.reverseMap).not.toHaveBeenCalled();
                    expect(pixelMapper.getPartialDerivatives).not.toHaveBeenCalled();
                });
            }
        )
    });
});