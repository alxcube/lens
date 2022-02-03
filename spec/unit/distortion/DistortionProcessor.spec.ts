import {DistortionProcessor} from "../../../src";
import ImageAdapterMock from "../../ mocks/ImageAdapterMock";
import ReversePixelMapperMock from "../../ mocks/ReversePixelMapperMock";
import ResamplerMock from "../../ mocks/ResamplerMock";

function createDistortionProcessor(): DistortionProcessor<ImageAdapterMock> {
    const processor = new DistortionProcessor<ImageAdapterMock>(
        ImageAdapterMock.create(100, 50),
        ReversePixelMapperMock.create(),
        ResamplerMock.create(),
        true
    );

    return processor;
}

describe('DistortionProcessor class', () => {
    describe('DistortionProcessor.process()', () => {
        let processor: DistortionProcessor<ImageAdapterMock>;

        beforeEach(() => {
            processor = createDistortionProcessor();
        });

        it ('Should return Promise<DistortionResult>', () => {
            return processor.process().then(result => {
                expect(typeof result).toBe('object');
                expect(result.image).toBeInstanceOf(ImageAdapterMock);
                expect(result.distortion).toBeInstanceOf(ReversePixelMapperMock);
                expect(typeof result.startTimestamp).toBe('number');
                expect(typeof result.endTimestamp).toBe('number');
                expect(result.endTimestamp).toBeGreaterThanOrEqual(result.startTimestamp);
                expect(typeof result.duration).toBe('number');
            });
        });
    });
});

