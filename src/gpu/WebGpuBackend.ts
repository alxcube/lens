import { PointResampler } from "../color-resampler";
import {
  BaseDistortionProcessorFactory,
  type GpuBackend,
  type GpuDistortionJob,
  type GpuFallbackReason,
  type GpuOption,
  type GpuPreparation,
  ReversePixelMappingProcessor,
} from "../distortion-processing";
import {
  acquireDevice,
  forgetDevice,
  getReadyDevice,
  isPrepared,
} from "./acquireDevice";
import type { ShaderComponents } from "./composeShader";
import {
  type GpuDeviceContext,
  type GpuDeviceProvider,
  GpuDistortionProcessor,
} from "./GpuDistortionProcessor";
import type { GpuRunStats } from "./dispatchBudget";
import type { GpuRunLimits } from "./GpuRun";
import { forgetPipelines, getPipeline, hasPipeline } from "./pipelineCache";
import { isEwaReversePixelMapper } from "../pixel-mapper";
import {
  compileEwaResampler,
  findMapperSnippet,
  interpolationSnippets,
  isBuiltInEwaResampler,
  type MapperProgram,
  pointResamplerProgram,
  type ResamplerProgram,
  virtualPixelSnippets,
} from "./snippets";

/**
 * Returns the shader components for the job, or the reason it can't run on
 * GPU. Checked before a device is requested.
 *
 * @internal
 * @param job
 */
export function resolveShaderComponents(
  job: GpuDistortionJob
):
  | (ShaderComponents & { mapper: MapperProgram; resampler: ResamplerProgram })
  | GpuFallbackReason {
  const mapperSnippet = findMapperSnippet(job.mapper);
  if (!mapperSnippet) {
    return "unsupported-mapper";
  }
  // Exact classes: custom resamplers (and subclasses) aren't ported.
  let resampler: ResamplerProgram;
  if (job.resampler.constructor === PointResampler) {
    resampler = pointResamplerProgram;
  } else if (
    isBuiltInEwaResampler(job.resampler) &&
    isEwaReversePixelMapper(job.mapper)
  ) {
    resampler = compileEwaResampler(
      job.resampler,
      job.mapper,
      job.virtualPixelMethod
    );
  } else {
    return "unsupported-resampler";
  }
  const interpolation = interpolationSnippets.get(job.interpolationMethod);
  if (!interpolation) {
    return "unsupported-interpolation";
  }
  const virtualPixel = virtualPixelSnippets.get(job.virtualPixelMethod);
  if (!virtualPixel) {
    return "unsupported-virtual-pixel-method";
  }
  if (job.source.getQuantumRange() !== 255) {
    return "unsupported-image";
  }
  return {
    mapper: mapperSnippet.compile(job.mapper),
    interpolation,
    virtualPixel,
    resampler,
  };
}

/**
 * WebGpuBackend options.
 * @internal
 */
export interface WebGpuBackendOptions {
  /**
   * Run limits overriding the device's: tests lower them to exercise tiling
   * and dispatch splitting on small images.
   */
  limits?: Partial<GpuRunLimits>;

  /**
   * Receives the statistics of every run on GPU (bench, tests).
   */
  onRunStats?: (stats: GpuRunStats) => void;
}

/**
 * Returns the device provider of a job: the device of the `gpu` option (or
 * `navigator.gpu`), acquired when the processor asks for it.
 *
 * @param components
 * @param gpu
 */
function createDeviceProvider(
  components: ShaderComponents,
  gpu: GpuOption | undefined
): GpuDeviceProvider {
  const acquire = async (): Promise<GpuDeviceContext | GpuFallbackReason> => {
    const device = await acquireDevice(gpu);
    if (typeof device === "string") {
      return device;
    }
    return { device, pipeline: await getPipeline(device, components) };
  };
  return {
    isReady() {
      const device = getReadyDevice(gpu);
      return (
        device !== undefined &&
        (isPrepared(gpu) || hasPipeline(device, components))
      );
    },
    acquire,
    async replace(failed) {
      forgetPipelines(failed);
      forgetDevice(gpu, failed);
      const replacement = await acquire();
      if (typeof replacement === "string" || replacement.device === failed) {
        return undefined;
      }
      return replacement;
    },
  };
}

/**
 * WebGPU distortion backend. Supports every built-in reverse pixel mapper
 * (see mapperSnippets), the point and EWA resamplers (EWA with any resample
 * filter), every built-in interpolation method (interpolationSnippets),
 * every built-in virtual pixel method (virtualPixelSnippets) and output
 * scaling. Custom mappers and resamplers run on CPU.
 */
export class WebGpuBackend implements GpuBackend {
  /**
   * WebGpuBackend constructor.
   *
   * @param options Internal options (tests).
   */
  constructor(private readonly options: WebGpuBackendOptions = {}) {}

  /**
   * @inheritDoc
   */
  async prepare(
    job: GpuDistortionJob,
    gpu?: GpuOption
  ): Promise<GpuPreparation | { fallbackReason: GpuFallbackReason }> {
    const components = resolveShaderComponents(job);
    if (typeof components === "string") {
      return { fallbackReason: components };
    }
    const provider = createDeviceProvider(components, gpu);

    let fallbackReason: GpuFallbackReason | undefined;
    const processorFactory = new BaseDistortionProcessorFactory(
      (asyncTimeout, abortSignal) =>
        new GpuDistortionProcessor(
          provider,
          components.mapper,
          components.resampler,
          job,
          new ReversePixelMappingProcessor(asyncTimeout, abortSignal),
          (reason) => {
            fallbackReason = reason;
          },
          this.options.limits,
          this.options.onRunStats
        )
    );
    return {
      processorFactory,
      getFallbackReason: () => fallbackReason,
    };
  }
}
