import type { ColorResampler } from "../color-resampler";
import { AbortException } from "../exception";
import type { ImageAdapter } from "../image-adapter";
import { createDeferred, type Deferred } from "../utils";
import type { DistortionProcessor } from "./DistortionProcessor";

/**
 * Reverse pixel mapping process scope.
 * @internal
 */
export interface ProcessScope<ResourceType> {
  /**
   * Deferred object which will be resolved when all image pixels are processed.
   */
  deferred: Deferred<void>;

  /**
   * Target image.
   */
  image: ImageAdapter<ResourceType>;

  /**
   * Color resampler.
   */
  resampler: ColorResampler;

  /**
   * Current column (0-based pixel index), remembered between partial image
   * pixels loops.
   */
  column: number;

  /**
   * Current row (0-based pixel index), remembered between partial image pixels
   * loops.
   */
  row: number;

  /**
   * Viewport X coordinate of the first column (viewport `x1`).
   */
  originX: number;

  /**
   * Viewport Y coordinate of the first row (viewport `y1`).
   */
  originY: number;

  /**
   * Number of columns (target image width in pixels).
   */
  columns: number;

  /**
   * Number of rows (target image height in pixels).
   */
  rows: number;
}

/**
 * Reverse Pixel Mapping processor.
 */
export class ReversePixelMappingProcessor implements DistortionProcessor {
  /**
   * ReversePixelMappingProcessor constructor.
   *
   * @param asyncTimeout Timeout for delaying further pixel processing.
   */
  constructor(
    private asyncTimeout: number,
    private abortSignal?: AbortSignal
  ) {}

  /**
   * Processes reverse pixel mapping.
   *
   * @param targetImage
   * @param resampler
   */
  async process<ResourceType>(
    targetImage: ImageAdapter<ResourceType>,
    resampler: ColorResampler
  ): Promise<ImageAdapter<ResourceType>> {
    const scope = this.createProcessScope(targetImage, resampler);
    this.doProcess(scope, this.asyncTimeout);
    await scope.deferred.promise;
    targetImage.commit();
    return targetImage;
  }

  /**
   * Creates scope for particular image processing.
   *
   * @param image
   * @param resampler
   * @private
   */
  private createProcessScope<ResourceType>(
    image: ImageAdapter<ResourceType>,
    resampler: ColorResampler
  ): ProcessScope<ResourceType> {
    const vp = image.getViewport();
    // Pixel (column, row) is at viewport position (x1 + column, y1 + row),
    // also when the origin is fractional (e.g. after output scaling).
    return {
      deferred: createDeferred(),
      image,
      resampler,
      column: 0,
      row: 0,
      originX: vp.x1,
      originY: vp.y1,
      columns: image.width,
      rows: image.height,
    };
  }

  /**
   * Processes copying of resampled colors of source image to target image.
   *
   * @param scope
   * @param asyncTimeout
   * @private
   */
  private doProcess<ResourceType>(
    scope: ProcessScope<ResourceType>,
    asyncTimeout: number
  ): void {
    if (this.abortSignal && this.abortSignal.aborted) {
      scope.deferred.reject(
        this.abortSignal.reason instanceof Error
          ? this.abortSignal.reason
          : new AbortException(String(this.abortSignal.reason))
      );
      return;
    }
    const startTime = Date.now();
    const { image, resampler, originX, originY, columns, rows } = scope;
    let { column, row } = scope;

    while (row < rows) {
      const y = originY + row;
      while (column < columns) {
        const x = originX + column;
        image.setPixelColor(x, y, resampler.getResampledColor(x, y));
        column++;

        if (Date.now() - startTime >= asyncTimeout) {
          scope.column = column;
          scope.row = row;
          setTimeout(this.doProcess.bind(this, scope, asyncTimeout), 0);
          return;
        }
      }
      row++;
      column = 0;
    }

    scope.deferred.resolve();
  }
}
