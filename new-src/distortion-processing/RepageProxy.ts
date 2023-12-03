import { isPoint } from "../types";
import type { DistortionProcessor } from "./DistortionProcessor";
import type { ImageAdapter } from "../image-adapter";
import type { ColorResampler } from "../color-resampler";
import type { Point } from "../types";

/**
 * Proxy for performing image virtual viewport re-paging after distortion process.
 */
export class RepageProxy implements DistortionProcessor {
  /**
   * RepageProxy constructor.
   *
   * @param processor
   * @param offset
   */
  constructor(
    private readonly processor: DistortionProcessor,
    private readonly offset?: Point
  ) {}

  /**
   * Applies provided offset to image virtual viewport or resets image viewport offset to (0, 0) if no offset was provided.
   *
   * @param targetImage
   * @param resampler
   */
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
