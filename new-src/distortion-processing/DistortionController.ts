import type { ImageAdapter } from "../image-adapter/ImageAdapter";
import type { ViewportLiteral } from "../image-adapter/ViewportLiteral";
import type { OutputViewportResolver } from "../output-viewport-strategy/OutputViewportResolver";
import type { ReversePixelMapper } from "../pixel-mapper/ReversePixelMapper";
import type { ColorResampler } from "../color-resampler";
import type { DistortionProcessorFactory } from "./DistortionProcessorFactory";
import type { Point } from "../Point";

export interface DistortionControllerOptions {
  viewport?: "bestFit" | true | ViewportLiteral;
  outputScaling?: number;
  asyncTimeout?: number;
  repage?: boolean | Point;
}
export class DistortionController {
  constructor(
    private outputViewportResolver: OutputViewportResolver,
    private distortionProcessorFactory: DistortionProcessorFactory
  ) {}
  async distort<ResourceType>(
    image: ImageAdapter<ResourceType>,
    reversePixelMapper: ReversePixelMapper,
    resampler: ColorResampler,
    options: DistortionControllerOptions = {}
  ): Promise<ImageAdapter<ResourceType>> {
    const {
      viewport = false,
      outputScaling = 1,
      repage,
      asyncTimeout = 50,
    } = options;
    const targetImage = await this.createTargetImage(
      image,
      reversePixelMapper,
      viewport,
      outputScaling
    );

    const distortionProcessor = this.distortionProcessorFactory.create({
      outputScaling,
      repage,
      asyncTimeout,
    });

    return distortionProcessor.process(targetImage, resampler);
  }

  private createTargetImage<ResourceType>(
    image: ImageAdapter<ResourceType>,
    reversePixelMapper: ReversePixelMapper,
    viewport: "bestFit" | boolean | ViewportLiteral,
    outputScaling: number
  ): Promise<ImageAdapter<ResourceType>> {
    const outputViewport = this.outputViewportResolver.resolve(
      image,
      reversePixelMapper,
      viewport
    );
    if (outputScaling !== 1) {
      outputViewport.scale(outputScaling);
    }
    return image.getBlank(outputViewport);
  }
}
