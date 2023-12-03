import type { DistortionProcessor, ImageAdapter } from "../../src";

export class FakeDistortionProcessor implements DistortionProcessor {
  process<ResourceType>(
    targetImage: ImageAdapter<ResourceType>
  ): Promise<ImageAdapter<ResourceType>> {
    return Promise.resolve(targetImage);
  }
}
