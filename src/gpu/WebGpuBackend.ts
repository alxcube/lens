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
import {
  findMapperSnippet,
  interpolationSnippets,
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
): ShaderComponents | GpuFallbackReason {
  const mapper = findMapperSnippet(job.mapper);
  if (!mapper) {
    return "unsupported-mapper";
  }
  // Exact class: EWA and custom resamplers aren't ported.
  if (job.resampler.constructor !== PointResampler) {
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
  return { mapper, interpolation, virtualPixel };
}

/**
 * WebGPU distortion backend. Supports the Affine mapper (also from the
 * AffineProjection, ScaleRotateTranslate and RigidAffine factories), the point
 * resampler with Nearest and Bilinear interpolation, and Edge virtual pixels.
 * Anything else runs on CPU.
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
    const coefficients = components.mapper.coefficients(job.mapper);

    let fallbackReason: GpuFallbackReason | undefined;
    const processorFactory = new BaseDistortionProcessorFactory(
      (asyncTimeout, abortSignal) =>
        new GpuDistortionProcessor(
          device,
          pipeline,
          coefficients,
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
