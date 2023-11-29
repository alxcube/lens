import type {
  DistortionProcessorFactory,
  DistortionProcessorFactoryOptions,
} from "./DistortionProcessorFactory";
import type { DistortionProcessor } from "./DistortionProcessor";
import { ReversePixelMappingProcessor } from "./ReversePixelMappingProcessor";
import { SuperSamplingProxy } from "./SuperSamplingProxy";
import { RepageProxy } from "./RepageProxy";
import { isPoint } from "../isPoint";

export class BaseDistortionProcessorFactory
  implements DistortionProcessorFactory
{
  create(options: DistortionProcessorFactoryOptions = {}): DistortionProcessor {
    const { asyncTimeout = 50, outputScaling = 1, repage = false } = options;
    let processor: DistortionProcessor = new ReversePixelMappingProcessor(
      asyncTimeout
    );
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
