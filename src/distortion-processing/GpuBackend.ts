import type { InterpolationMethod } from "../color-interpolator";
import type { ColorResampler } from "../color-resampler";
import type { ImageAdapter } from "../image-adapter";
import type { VirtualPixelMethod } from "../pixel-accessor";
import type { ReversePixelMapper } from "../pixel-mapper";
import type { Color } from "../types";
import type { DistortionProcessorFactory } from "./DistortionProcessorFactory";

/**
 * Distortion backend option:
 * * `"cpu"`: the JavaScript pipeline (default).
 * * `"gpu"`: WebGPU compute, from the `@alxcube/lens/gpu` subpath (call its
 *   `registerGpuBackend()` first). Runs on CPU, and says why in
 *   `DistortionResult.fallbackReason`, when the GPU backend isn't registered,
 *   WebGPU or an adapter is missing, or the distortion uses something the GPU
 *   backend doesn't support yet.
 * * `"auto"`: reserved for picking a backend by image size. For now it is the
 *   same as `"cpu"`.
 */
export type DistortionBackend = "cpu" | "gpu" | "auto";

/**
 * Why a distortion with `backend: "gpu"` ran on CPU.
 * * `"gpu-not-registered"`: `registerGpuBackend()` from `@alxcube/lens/gpu`
 *   wasn't called.
 * * `"webgpu-unavailable"`: no `gpu` option and no `navigator.gpu`.
 * * `"no-adapter"`: no WebGPU adapter, or the device request failed.
 * * `"unsupported-mapper"`: the reverse pixel mapper has no GPU implementation
 *   (custom mappers and subclasses of built-in ones).
 * * `"unsupported-resampler"`: the color resampler isn't supported (a custom
 *   resampler; both built-in ones, point and EWA, are).
 * * `"unsupported-interpolation"`: the interpolation method isn't supported
 *   (every built-in method is: a value outside InterpolationMethod).
 * * `"unsupported-virtual-pixel-method"`: the virtual pixel method isn't
 *   supported (every built-in method is: a value outside
 *   VirtualPixelMethod).
 * * `"unsupported-option"`: another option isn't supported (output scaling,
 *   fractional output viewport origin).
 * * `"unsupported-image"`: the image isn't 8-bit (quantum range other than
 *   255).
 * * `"image-too-large"`: the source or result exceeds the device's buffer or
 *   dispatch limits.
 * * `"mapper-too-large"`: the mapper's coefficients exceed the device's buffer
 *   limit (Shepards with millions of control points).
 * * `"ewa-too-heavy"`: an EWA ellipse covers more source pixels than one GPU
 *   invocation scans safely before the device watchdog (about 4 million;
 *   next to a Perspective horizon of a large source with Edge or tiled
 *   virtual pixels, whose ellipses cover up to 16 times the source area).
 */
export type GpuFallbackReason =
  | "gpu-not-registered"
  | "webgpu-unavailable"
  | "no-adapter"
  | "unsupported-mapper"
  | "unsupported-resampler"
  | "unsupported-interpolation"
  | "unsupported-virtual-pixel-method"
  | "unsupported-option"
  | "unsupported-image"
  | "image-too-large"
  | "mapper-too-large"
  | "ewa-too-heavy";

/**
 * WebGPU entry point accepted by the `gpu` option: a `GPU` object
 * (`navigator.gpu`, or `create()` of the `webgpu` package in Node.js) or a
 * ready `GPUDevice`.
 */
export type GpuOption = GPU | GPUDevice;

/**
 * Everything the GPU backend needs to know about a distortion, resolved by
 * DistortionService with the same options as the CPU pipeline.
 * @internal
 */
export interface GpuDistortionJob {
  /**
   * Source image adapter (not decorated).
   */
  source: ImageAdapter<unknown>;

  /**
   * Reverse pixel mapper.
   */
  mapper: ReversePixelMapper;

  /**
   * Color resampler the CPU pipeline would use (its kind decides support).
   */
  resampler: ColorResampler;

  /**
   * Interpolation method.
   */
  interpolationMethod: InterpolationMethod;

  /**
   * Virtual pixel method.
   */
  virtualPixelMethod: VirtualPixelMethod;

  /**
   * Matte color for invalid mappings, in quantum units.
   */
  matteColor: Color;

  /**
   * Output scaling factor.
   */
  outputScaling: number;

  /**
   * Abort signal.
   */
  abortSignal?: AbortSignal;
}

/**
 * GPU backend, ready to run a distortion.
 * @internal
 */
export interface GpuPreparation {
  /**
   * Factory of the processor that runs the distortion on GPU.
   */
  processorFactory: DistortionProcessorFactory;

  /**
   * Returns the reason the processor ran on CPU after all (decided once the
   * output size is known), or undefined if it ran on GPU.
   */
  getFallbackReason(): GpuFallbackReason | undefined;
}

/**
 * GPU backend, registered in the service container as "GpuBackend" by
 * `registerGpuBackend()` of `@alxcube/lens/gpu`.
 * @internal
 */
export interface GpuBackend {
  /**
   * Checks support for the job, acquires a device and compiles the pipeline.
   * Resolves with a preparation, or with the reason to run on CPU.
   *
   * @param job
   * @param gpu
   */
  prepare(
    job: GpuDistortionJob,
    gpu?: GpuOption
  ): Promise<GpuPreparation | { fallbackReason: GpuFallbackReason }>;
}
