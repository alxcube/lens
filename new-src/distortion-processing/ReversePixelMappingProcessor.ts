import type { ColorResampler } from "../color-resampler";
import type { ImageAdapter } from "../image-adapter/ImageAdapter";
import { createDeferred, type Deferred } from "../utils/createDeferred";
import type { DistortionProcessor } from "./DistortionProcessor";

interface ProcessScope<ResourceType> {
  deferred: Deferred<void>;
  image: ImageAdapter<ResourceType>;
  resampler: ColorResampler;
  currentX: number;
  currentY: number;
  startX: number;
  endX: number;
  endY: number;
}
export class ReversePixelMappingProcessor implements DistortionProcessor {
  constructor(private asyncTimeout: number) {}
  async process<ResourceType>(
    targetImage: ImageAdapter<ResourceType>,
    resampler: ColorResampler
  ): Promise<ImageAdapter<ResourceType>> {
    const scope = this.createProcessScope(targetImage, resampler);
    this.doProcess(scope, this.asyncTimeout);
    await scope.deferred.promise;
    return targetImage.commit();
  }

  private createProcessScope<ResourceType>(
    image: ImageAdapter<ResourceType>,
    resampler: ColorResampler
  ): ProcessScope<ResourceType> {
    const vp = image.getViewport();
    const startX = Math.floor(vp.x1);
    const endX = Math.floor(vp.x2);
    const endY = Math.floor(vp.y2);
    const currentX = startX;
    const currentY = Math.floor(vp.y1);
    return {
      deferred: createDeferred(),
      image,
      resampler,
      startX,
      endX,
      endY,
      currentX,
      currentY,
    };
  }

  private doProcess<ResourceType>(
    scope: ProcessScope<ResourceType>,
    asyncTimeout: number
  ): void {
    const startTime = Date.now();
    const { image, resampler, startX, endX, endY } = scope;
    let { currentX: x, currentY: y } = scope;

    while (y <= endY) {
      while (x <= endX) {
        image.setPixelColor(x, y, resampler.getResampledColor(x, y));
        x++;

        if (Date.now() - startTime >= asyncTimeout) {
          scope.currentX = x;
          scope.currentY = y;
          setTimeout(this.doProcess.bind(this, scope, asyncTimeout), 0);
          return;
        }
      }
      y++;
      x = startX;
    }

    scope.deferred.resolve();
  }
}
