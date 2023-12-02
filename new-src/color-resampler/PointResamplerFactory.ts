import type { ColorResamplerFactory } from "./ColorResamplerFactory";
import type { ImageAdapter } from "../image-adapter";
import type { Color } from "../types";
import { PointResampler } from "./PointResampler";
import type { ReversePixelMapper } from "../pixel-mapper";

export class PointResamplerFactory implements ColorResamplerFactory {
  readonly supportsEwa = false;
  readonly requiresResampleFilter = false;
  create(
    image: ImageAdapter<unknown>,
    reversePixelMapper: ReversePixelMapper,
    matteColor: Color
  ): PointResampler {
    return new PointResampler(image, reversePixelMapper, matteColor);
  }
}
