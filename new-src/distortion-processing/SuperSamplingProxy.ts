import type { DistortionProcessor } from "./DistortionProcessor";
import type { ImageAdapter } from "../image-adapter/ImageAdapter";
import type { ColorResampler } from "../color-resampler";

export class SuperSamplingProxy implements DistortionProcessor {
  constructor(
    private readonly processor: DistortionProcessor,
    private readonly superSamplingFactor: number
  ) {}

  async process<ResourceType>(
    targetImage: ImageAdapter<ResourceType>,
    resampler: ColorResampler
  ): Promise<ImageAdapter<ResourceType>> {
    if (this.superSamplingFactor !== 1) {
      resampler.setScaling(1 / this.superSamplingFactor);
    }
    const result = await this.processor.process(targetImage, resampler);
    if (this.superSamplingFactor !== 1) {
      return result.scale(1 / this.superSamplingFactor);
    }
    return result;
  }
}
