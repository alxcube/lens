import type { ColorResampler } from "../color-resampler";
import type {
  DistortionProcessor,
  GpuDistortionJob,
  GpuFallbackReason,
} from "../distortion-processing";
import {
  type ImageAdapter,
  isBulkRgbaAccessor,
  VirtualViewportProxy,
} from "../image-adapter";
import {
  createRunStats,
  type GpuRunStats,
  throwIfAborted,
} from "./dispatchBudget";
import {
  getRunLimits,
  GpuRun,
  GpuRunError,
  type GpuRunLimits,
  MAX_MAPPER_PIXEL_COST,
} from "./GpuRun";
import type { GpuPipeline } from "./pipelineCache";
import type { MapperProgram, ResamplerProgram } from "./snippets";
import { type OutputGeometry, outputGeometry } from "./tiling";

/**
 * `backend: "auto"`: smallest output (pixels) run on GPU when the device and
 * the pipeline are ready from an earlier distortion. Warm, the GPU beats the
 * CPU from about 64 × 64 output pixels on an RTX 4070 and from 256 × 256 on
 * software adapters (SwiftShader: 4.4 ms vs 11 ms for Affine + Bilinear;
 * bench/README.md); EWA costs the CPU 2-14 times more per pixel.
 * @internal
 */
export const AUTO_MIN_PIXELS_WARM = 256 * 256;

/**
 * `backend: "auto"` with the point resampler: smallest output (pixels) run
 * on GPU when the device or the pipeline has to be created first (about
 * 70-100 ms on an RTX 4070, plus 5-35 ms per pipeline). The CPU takes
 * ~200 ms for 1024 × 1024 pixels of Affine + Bilinear, the GPU's first call
 * ~100 ms.
 * @internal
 */
export const AUTO_MIN_PIXELS_COLD = 1024 * 1024;

/**
 * `backend: "auto"` with the EWA resampler: as AUTO_MIN_PIXELS_COLD. The CPU
 * takes 0.4-0.9 µs per EWA pixel (~230-530 ms for 768 × 768 pixels), the
 * GPU's first call ~100-140 ms (an EWA pipeline compiles in ~70 ms).
 * @internal
 */
export const AUTO_MIN_PIXELS_COLD_EWA = 768 * 768;

/**
 * Device and pipeline of a run.
 * @internal
 */
export interface GpuDeviceContext {
  device: GPUDevice;
  pipeline: GpuPipeline;
}

/**
 * Gives the processor its device and pipeline, acquired once the output is
 * known (so `"auto"` acquires nothing for small outputs), and replaces them
 * after a device loss.
 * @internal
 */
export interface GpuDeviceProvider {
  /**
   * Returns true if the device and the pipeline are ready (no request or
   * compilation needed).
   */
  isReady(): boolean;

  /**
   * Resolves with the device and the pipeline, or the reason there is none.
   */
  acquire(): Promise<GpuDeviceContext | GpuFallbackReason>;

  /**
   * Forgets a failed device (its pipelines and, if cached, the device) and
   * resolves with a new device and pipeline, or undefined when there can be
   * none (a device passed in the `gpu` option).
   *
   * @param failed
   */
  replace(failed: GPUDevice): Promise<GpuDeviceContext | undefined>;
}

/**
 * Writes straight RGBA bytes to the image: in one call for bulk RGBA
 * accessors, otherwise pixel by pixel.
 *
 * @param image
 * @param rgba
 */
function writeRgba(image: ImageAdapter<unknown>, rgba: Uint8Array): void {
  if (isBulkRgbaAccessor(image)) {
    image.writeRgba(rgba);
    return;
  }
  const { width, height } = image;
  for (let y = 0, offset = 0; y < height; y++) {
    for (let x = 0; x < width; x++, offset += 4) {
      image.setPixelColor(x, y, [
        rgba[offset],
        rgba[offset + 1],
        rgba[offset + 2],
        rgba[offset + 3],
      ]);
    }
  }
}

/**
 * Distortion processor that runs the resampler loop on a WebGPU device
 * (GpuRun): uploads the source, dispatches, reads the result back and
 * writes it to the target adapter, all of it at once: a failed run leaves
 * the target untouched. Falls back to the CPU processor (and reports why)
 * when the output can't run on the device, when `"auto"` finds it too small,
 * and when the device fails: after a device loss it retries once on a new
 * device, after running out of memory once with smaller tiles.
 * @internal
 */
export class GpuDistortionProcessor implements DistortionProcessor {
  /**
   * GpuDistortionProcessor constructor.
   *
   * @param provider Device and pipeline.
   * @param mapperProgram The mapper's program, giving its coefficients.
   * @param resamplerProgram The resampler's program, giving its data.
   * @param job
   * @param cpuProcessor Processor to run on CPU instead.
   * @param reportFallback Called with the reason when running on CPU.
   * @param limits Run limits overriding the device's (tests).
   * @param onRunStats Receives the statistics of each run on GPU (bench,
   *   tests).
   */
  constructor(
    private readonly provider: GpuDeviceProvider,
    private readonly mapperProgram: MapperProgram,
    private readonly resamplerProgram: ResamplerProgram,
    private readonly job: GpuDistortionJob,
    private readonly cpuProcessor: DistortionProcessor,
    private readonly reportFallback: (reason: GpuFallbackReason) => void,
    private readonly limits: Partial<GpuRunLimits> = {},
    private readonly onRunStats?: (stats: GpuRunStats) => void
  ) {}

  /**
   * @inheritDoc
   */
  async process<ResourceType>(
    targetImage: ImageAdapter<ResourceType>,
    resampler: ColorResampler
  ): Promise<ImageAdapter<ResourceType>> {
    throwIfAborted(this.job.abortSignal);
    const fallback = (reason: GpuFallbackReason) => {
      this.reportFallback(reason);
      return this.cpuProcessor.process(targetImage, resampler);
    };
    const geometry = outputGeometry(targetImage);
    if (typeof geometry === "string") {
      return fallback(geometry);
    }
    if (
      this.job.backend === "auto" &&
      geometry.width * geometry.height < this.autoThreshold()
    ) {
      return fallback("below-auto-threshold");
    }
    let context = await this.provider.acquire();
    if (typeof context === "string") {
      return fallback(context);
    }

    const viewport = targetImage.getViewport();
    const scaling = resampler.getScaling();
    // Read now: best fit and the output viewport have changed the mapper.
    const coefficients = new Float32Array(
      this.mapperProgram.coefficients({ viewport, scaling })
    );
    const resamplerData = new Float32Array(
      this.resamplerProgram.data({ viewport, scaling })
    );
    if (
      (this.mapperProgram.pixelCost?.(coefficients) ?? 0) >
      MAX_MAPPER_PIXEL_COST
    ) {
      return fallback("mapper-too-large");
    }
    const target =
      targetImage instanceof VirtualViewportProxy
        ? (targetImage.getAdapter() as ImageAdapter<ResourceType>)
        : targetImage;
    // Random virtual pixels: a new sequence per run, as on CPU.
    const seed = Math.floor(Math.random() * 0x100000000);

    let tileBytes: number | undefined;
    for (let attempt = 0; ; attempt++) {
      const limits = getRunLimits(context.device, this.limits);
      if (tileBytes !== undefined) {
        limits.maxTileBytes = tileBytes;
      }
      if (coefficients.byteLength > limits.maxBufferBytes) {
        return fallback("mapper-too-large");
      }
      const stats = createRunStats();
      try {
        const reason = await new GpuRun({
          device: context.device,
          pipeline: context.pipeline,
          mapper: this.mapperProgram,
          resampler: this.resamplerProgram,
          coefficients,
          resamplerData,
          source: this.job.source,
          geometry,
          virtualPixelMethod: this.job.virtualPixelMethod,
          matte: this.job.matteColor,
          scaling,
          seed,
          limits,
          abortSignal: this.job.abortSignal,
          stats,
        }).run((rgba) => {
          throwIfAborted(this.job.abortSignal);
          keepUnwrittenPixels(rgba, target, geometry);
          writeRgba(target, rgba);
        });
        if (reason) {
          return fallback(reason);
        }
        this.onRunStats?.(stats);
        targetImage.commit();
        return targetImage;
      } catch (e) {
        if (!(e instanceof GpuRunError)) {
          throw e;
        }
        // Validation errors are Lens bugs: they would happen again.
        if (attempt > 0 || e.reason === "gpu-error") {
          return fallback(e.reason);
        }
        if (e.reason === "device-lost") {
          const replacement = await this.provider.replace(context.device);
          if (!replacement) {
            return fallback("device-lost");
          }
          context = replacement;
        } else {
          // Out of memory: smaller tiles.
          tileBytes = Math.min(limits.maxTileBytes, limits.maxBufferBytes) / 4;
        }
      }
    }
  }

  /**
   * Returns the smallest output (pixels) `"auto"` runs on GPU.
   */
  private autoThreshold(): number {
    if (this.provider.isReady()) {
      return AUTO_MIN_PIXELS_WARM;
    }
    return this.resamplerProgram.costEntryPoints
      ? AUTO_MIN_PIXELS_COLD_EWA
      : AUTO_MIN_PIXELS_COLD;
  }
}

/**
 * Copies the target pixels the CPU loop never writes (the last
 * `loopShift` ones, see outputGeometry()) into the result.
 *
 * @param rgba Result.
 * @param target
 * @param geometry
 */
function keepUnwrittenPixels(
  rgba: Uint8Array,
  target: ImageAdapter<unknown>,
  geometry: OutputGeometry
): void {
  const { width, height, loopShift } = geometry;
  for (let i = width * height - loopShift; i < width * height; i++) {
    const color = target.getPixelColor(i % width, Math.floor(i / width));
    for (let c = 0; c < 4; c++) {
      rgba[i * 4 + c] = color[c];
    }
  }
}
