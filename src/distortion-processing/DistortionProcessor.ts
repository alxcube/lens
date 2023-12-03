import type { ColorResampler } from "../color-resampler";
import type { ImageAdapter } from "../image-adapter";

/**
 * Image distortion processor interface.
 */
export interface DistortionProcessor {
  /**
   * Processes image distortion.
   *
   * @param targetImage
   * @param resampler
   */
  process<ResourceType>(
    targetImage: ImageAdapter<ResourceType>,
    resampler: ColorResampler
  ): Promise<ImageAdapter<ResourceType>>;
}
