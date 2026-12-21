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
 * * `"auto"`: the GPU where it pays off, otherwise the CPU. Like `"gpu"` (and
 *   with the same fallbacks), but the GPU runs only for outputs of at least
 *   256 × 256 pixels when the device and the shader are ready from an
 *   earlier distortion, and otherwise from 1024 × 1024 pixels (768 × 768
 *   with the EWA resampler), which pay for requesting the device and
 *   compiling the shader. Smaller outputs run on CPU with
 *   `fallbackReason: "below-auto-threshold"`.
 */
export type DistortionBackend = "cpu" | "gpu" | "auto";

/**
 * Why a distortion with `backend: "gpu"` or `"auto"` ran on CPU.
 * * `"gpu-not-registered"`: `registerGpuBackend()` from `@alxcube/lens/gpu`
 *   wasn't called.
 * * `"below-auto-threshold"`: `backend: "auto"` chose the CPU, the output is
 *   too small for the GPU to pay off (see DistortionBackend).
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
 * * `"unsupported-option"`: another option isn't supported: an output
 *   viewport whose size isn't a whole number of pixels (a fractional output
 *   scaling of an odd-sized viewport).
 * * `"unsupported-image"`: the image isn't 8-bit (quantum range other than
 *   255).
 * * `"image-too-large"`: even one tile can't run on the device. Outputs
 *   beyond the device's buffer limits run in tiles, and a source beyond them
 *   is uploaded per tile, only the region the tile reads; that region
 *   (the whole source with a tiled or random virtual pixel method once a
 *   tile reads outside the source) still exceeds the buffer limit.
 * * `"mapper-too-large"`: the mapper's coefficients exceed the device's buffer
 *   limit, or one pixel would loop over more control points than one GPU
 *   invocation does safely before the device watchdog (Shepards with
 *   millions of control points).
 * * `"ewa-too-heavy"`: an EWA ellipse covers more than 2^31 source pixels
 *   (only next to a Perspective horizon of a source above ~11000 × 11000
 *   pixels).
 * * `"device-lost"`: the GPU device was lost during the run and no new one
 *   could take over (a device passed in the `gpu` option can't be
 *   replaced, or the retry on a new device failed too).
 * * `"out-of-memory"`: the device ran out of memory, also when retried with
 *   smaller tiles.
 * * `"gpu-error"`: a WebGPU validation or internal error (a Lens bug:
 *   please report it).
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
  | "ewa-too-heavy"
  | "below-auto-threshold"
  | "device-lost"
  | "out-of-memory"
  | "gpu-error";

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

  /**
   * Backend asked for: `"gpu"`, or `"auto"` (the GPU only for outputs large
   * enough to pay off).
   */
  backend: "gpu" | "auto";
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
   * Checks support for the job. Resolves with a preparation, whose
   * processor acquires a device and compiles the pipeline once the output
   * size is known, or with the reason to run on CPU.
   *
   * @param job
   * @param gpu
   */
  prepare(
    job: GpuDistortionJob,
    gpu?: GpuOption
  ): Promise<GpuPreparation | { fallbackReason: GpuFallbackReason }>;
}
