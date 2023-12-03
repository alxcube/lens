import type { ColorResamplerFactory } from "./ColorResamplerFactory";
import type { ImageAdapter } from "../image-adapter";
import type { Color } from "../types";
import { PointResampler } from "./PointResampler";
import type { ReversePixelMapper } from "../pixel-mapper";

/**
 * PointResampler factory class.
 */
export class PointResamplerFactory implements ColorResamplerFactory {
  /**
   * @inheritDoc
   */
  readonly supportsEwa = false;

  /**
   * @inheritDoc
   */
  readonly requiresResampleFilter = false;

  /**
   * @inheritDoc
   */
  create(
    image: ImageAdapter<unknown>,
    reversePixelMapper: ReversePixelMapper,
    matteColor: Color
  ): PointResampler {
    return new PointResampler(image, reversePixelMapper, matteColor);
  }
}
