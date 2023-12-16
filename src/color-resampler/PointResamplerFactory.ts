import type { ColorInterpolatorFactory } from "../color-interpolator";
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
   * PointResamplerFactory constructor.
   * @param colorInterpolatorFactory
   */
  constructor(
    private readonly colorInterpolatorFactory: ColorInterpolatorFactory
  ) {}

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
    return new PointResampler(
      image,
      reversePixelMapper,
      this.colorInterpolatorFactory.create(image.getInterpolationMethod()),
      matteColor
    );
  }
}
