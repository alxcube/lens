import type { DistortionProcessorFactory } from "../../new-src";
import { FakeDistortionProcessor } from "./FakeDistortionProcessor";

export class FakeDistortionProcessorFactory
  implements DistortionProcessorFactory
{
  create(): FakeDistortionProcessor {
    return new FakeDistortionProcessor();
  }
}
