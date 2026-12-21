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
import { acquireDevice } from "./acquireDevice";
import type { ShaderComponents } from "./composeShader";
import { GpuDistortionProcessor } from "./GpuDistortionProcessor";
import { getPipeline } from "./pipelineCache";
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
  if (job.outputScaling !== 1) {
    return "unsupported-option";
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
 * WebGPU distortion backend. Supports every built-in reverse pixel mapper
 * (see mapperSnippets), the point and EWA resamplers (EWA with any resample
 * filter), every built-in interpolation method (interpolationSnippets) and
 * every built-in virtual pixel method (virtualPixelSnippets). Custom mappers
 * and resamplers run on CPU.
 */
export class WebGpuBackend implements GpuBackend {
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
    const device = await acquireDevice(gpu);
    if (typeof device === "string") {
      return { fallbackReason: device };
    }
    const pipeline = await getPipeline(device, components);

    let fallbackReason: GpuFallbackReason | undefined;
    const processorFactory = new BaseDistortionProcessorFactory(
      (asyncTimeout, abortSignal) =>
        new GpuDistortionProcessor(
          device,
          pipeline,
          components.mapper,
          components.resampler,
          job,
          new ReversePixelMappingProcessor(asyncTimeout, abortSignal),
          (reason) => {
            fallbackReason = reason;
          }
        )
    );
    return {
      processorFactory,
      getFallbackReason: () => fallbackReason,
    };
  }
}
