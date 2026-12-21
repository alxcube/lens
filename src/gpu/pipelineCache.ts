import {
  composeShader,
  getShaderKey,
  type ShaderComponents,
} from "./composeShader";
import type { ResamplerProgram } from "./snippets";
import { SHADER_STAGE_COMPUTE } from "./webgpuConstants";

/**
 * Compiled pipeline and its bind group layout.
 * @internal
 */
export interface GpuPipeline {
  /**
   * Compute pipeline.
   */
  pipeline: GPUComputePipeline;

  /**
   * Bind group layout: params, source, coefficients, destination,
   * resampler data.
   */
  layout: GPUBindGroupLayout;

  /**
   * Cost estimate pipelines (automatic layouts), for resamplers that have
   * them (ResamplerProgram.costEntryPoints).
   */
  cost?: { pixels: GPUComputePipeline; rows: GPUComputePipeline };
}

/**
 * Pipelines by device and shader key.
 */
const pipelines = new WeakMap<GPUDevice, Map<string, Promise<GpuPipeline>>>();

/**
 * Creates the bind group layout shared by all composed shaders. Explicit
 * (not "auto"), so a snippet that doesn't read a binding doesn't change it.
 *
 * @param device
 */
function createLayout(device: GPUDevice): GPUBindGroupLayout {
  return device.createBindGroupLayout({
    entries: [
      {
        binding: 0,
        visibility: SHADER_STAGE_COMPUTE,
        buffer: { type: "uniform" },
      },
      {
        binding: 1,
        visibility: SHADER_STAGE_COMPUTE,
        buffer: { type: "read-only-storage" },
      },
      {
        binding: 2,
        visibility: SHADER_STAGE_COMPUTE,
        buffer: { type: "read-only-storage" },
      },
      {
        binding: 3,
        visibility: SHADER_STAGE_COMPUTE,
        buffer: { type: "storage" },
      },
      {
        binding: 4,
        visibility: SHADER_STAGE_COMPUTE,
        buffer: { type: "read-only-storage" },
      },
    ],
  });
}

/**
 * Compiles a pipeline.
 *
 * @param device
 * @param components
 */
async function createPipeline(
  device: GPUDevice,
  components: ShaderComponents
): Promise<GpuPipeline> {
  const layout = createLayout(device);
  const module = device.createShaderModule({
    code: composeShader(components),
  });
  const costEntryPoints = (components.resampler as Partial<ResamplerProgram>)
    .costEntryPoints;
  const [pipeline, pixels, rows] = await Promise.all([
    device.createComputePipelineAsync({
      layout: device.createPipelineLayout({ bindGroupLayouts: [layout] }),
      compute: { module, entryPoint: "main" },
    }),
    ...(costEntryPoints
      ? [costEntryPoints.pixels, costEntryPoints.rows].map((entryPoint) =>
          device.createComputePipelineAsync({
            layout: "auto",
            compute: { module, entryPoint },
          })
        )
      : []),
  ]);
  return { pipeline, layout, ...(pixels ? { cost: { pixels, rows } } : {}) };
}

/**
 * Returns the pipeline for given components on given device, compiled once
 * per combination and device.
 *
 * @internal
 * @param device
 * @param components
 */
export function getPipeline(
  device: GPUDevice,
  components: ShaderComponents
): Promise<GpuPipeline> {
  let devicePipelines = pipelines.get(device);
  if (!devicePipelines) {
    devicePipelines = new Map();
    pipelines.set(device, devicePipelines);
  }
  const key = getShaderKey(components);
  let pipeline = devicePipelines.get(key);
  if (!pipeline) {
    pipeline = createPipeline(device, components);
    devicePipelines.set(key, pipeline);
    // Don't cache a failed compilation.
    pipeline.catch(() => devicePipelines.delete(key));
  }
  return pipeline;
}
