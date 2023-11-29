import type { DistortionProcessor } from "./DistortionProcessor";
import type { ImageAdapter } from "../image-adapter/ImageAdapter";
import type { ColorResampler } from "../color-resampler";
import type { Point } from "../Point";
import { isPoint } from "../isPoint";

export class RepageProxy implements DistortionProcessor {
  constructor(
    private readonly processor: DistortionProcessor,
    private readonly offset?: Point
  ) {}

  async process<ResourceType>(
    targetImage: ImageAdapter<ResourceType>,
    resampler: ColorResampler
  ): Promise<ImageAdapter<ResourceType>> {
    const result = await this.processor.process(targetImage, resampler);
    if (isPoint(this.offset)) {
      result.getViewport().offset(...this.offset);
    } else {
      result.getViewport().reset();
    }
    return result;
  }
}
