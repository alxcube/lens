import type { ColorResamplerFactory } from "./ColorResamplerFactory";
import type { ImageAdapter } from "../image-adapter/ImageAdapter";
import type { Color } from "../Color";
import { PointResampler } from "./PointResampler";
import type { ReversePixelMapper } from "../pixel-mapper/ReversePixelMapper";

export class PointResamplerFactory implements ColorResamplerFactory {
  readonly supportsEwa = false;
  create(
    image: ImageAdapter<unknown>,
    reversePixelMapper: ReversePixelMapper,
    matteColor: Color
  ): PointResampler {
    return new PointResampler(image, reversePixelMapper, matteColor);
  }
}
