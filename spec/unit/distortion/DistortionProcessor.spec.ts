import {DistortionProcessor} from "../../../src";
import FakeImageAdapter from "../../ mocks/FakeImageAdapter";
import FakeReversePixelMapper from "../../ mocks/FakeReversePixelMapper";
import FakeResampler from "../../ mocks/FakeResampler";

function createDistortionProcessor(): DistortionProcessor {
    const processor = new DistortionProcessor(
        FakeImageAdapter.create(100, 50),
        FakeReversePixelMapper.create(),
        FakeResampler.create(),
        true
    );

    return processor;
}

describe('DistortionProcessor class', () => {
    describe('DistortionProcessor.process()', () => {
        let processor: DistortionProcessor;

        beforeEach(() => {
            processor = createDistortionProcessor();
        });

        it ('Should return Promise<DistortionResult>', () => {
            return processor.process().then(result => {
                expect(typeof result).toBe('object');
                expect(result.image).toBeInstanceOf(FakeImageAdapter);
                expect(result.distortion).toBeInstanceOf(FakeReversePixelMapper);
                expect(typeof result.startTimestamp).toBe('number');
                expect(typeof result.endTimestamp).toBe('number');
                expect(result.endTimestamp).toBeGreaterThanOrEqual(result.startTimestamp);
                expect(typeof result.duration).toBe('number');
            });
        });
    });
});

