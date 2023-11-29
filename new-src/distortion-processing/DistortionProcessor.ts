import type { ColorResampler } from "../color-resampler";
import type { ImageAdapter } from "../image-adapter";

export interface DistortionProcessor {
  process<ResourceType>(
    targetImage: ImageAdapter<ResourceType>,
    resampler: ColorResampler
  ): Promise<ImageAdapter<ResourceType>>;
}
