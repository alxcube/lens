import {
  type DistortionProcessor,
  type DistortionProcessorFactoryOptions,
  isPoint,
  RepageProxy,
  SuperSamplingProxy,
  type DistortionProcessorFactory,
} from "../../new-src";
import { FakeDistortionProcessor } from "./FakeDistortionProcessor";

export class FakeDistortionProcessorFactory
  implements DistortionProcessorFactory
{
  create(options: DistortionProcessorFactoryOptions = {}): DistortionProcessor {
    const { outputScaling = 1, repage = false } = options;
    let processor: DistortionProcessor = new FakeDistortionProcessor();
    if (outputScaling !== 1) {
      processor = new SuperSamplingProxy(processor, outputScaling);
    }
    if (repage) {
      processor = new RepageProxy(
        processor,
        isPoint(repage) ? repage : undefined
      );
    }
    return processor;
  }
}
