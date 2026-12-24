import type {
  DistortionServiceOptions,
  GpuFallbackReason,
  GpuOption,
} from "../distortion-processing";
import { ImageDataAdapter } from "../image-adapter";
import type {
  ReversePixelMapper,
  ReversePixelMapperFactoriesPoolKeyMap,
} from "../pixel-mapper";
import type { ServiceContainer } from "../service-container";
import { serviceContainer } from "../serviceContainer";
import { acquireDevice, markPrepared } from "./acquireDevice";

/**
 * A distortion whose GPU pipeline prepareGpu() compiles ahead: the mapper
 * (a distortion name with its arguments, or a mapper instance) and the
 * options that choose the pipeline (`preferredResampler`, `filter`,
 * `interpolationMethod`, `virtualPixelMethod`). The pipeline doesn't depend
 * on the mapper's coefficients, the image or the viewport: one warm-up of a
 * GridMapper (or an Affine, …) covers every later table (or matrix) with the
 * same options.
 */
export type PrepareGpuWarmUp =
  | {
      /**
       * Distortion name.
       */
      distortion: keyof ReversePixelMapperFactoriesPoolKeyMap;

      /**
       * Distortion arguments, as for `distort()`.
       */
      args: number[];

      /**
       * Distortion options. `backend`, `gpu` and `viewport` are ignored.
       */
      options?: DistortionServiceOptions;
    }
  | {
      /**
       * Mapper instance, as for `distort()`.
       */
      distortion: ReversePixelMapper;

      /**
       * Distortion options. `backend`, `gpu` and `viewport` are ignored.
       */
      options?: DistortionServiceOptions;
    };

/**
 * Options of prepareGpu().
 */
export interface PrepareGpuOptions {
  /**
   * WebGPU entry point, as the `gpu` distortion option: pass the same value
   * to the distortions. Default `navigator.gpu`.
   */
  gpu?: GpuOption;

  /**
   * Container the GPU backend is registered in; defaults to the global one
   * that `distort()` uses.
   */
  container?: ServiceContainer;

  /**
   * Distortions whose pipelines to compile now (about 5-130 ms each on a
   * desktop GPU), so that no later distortion with the same pipeline waits
   * for a compilation.
   */
  warmUp?: readonly PrepareGpuWarmUp[];
}

/**
 * Prepares the GPU backend for a series of distortions: requests the device
 * the backend will use (cached for later distortions with the same `gpu`
 * option) and, with `warmUp`, compiles pipelines ahead.
 *
 * Once prepared, `backend: "auto"` treats the GPU as warm: it runs outputs
 * of 256 × 256 pixels and more on the GPU from the first distortion on,
 * instead of waiting for a large output (1024 × 1024, or 768 × 768 with
 * EWA) to pay for the device request first. A distortion whose pipeline
 * isn't compiled yet compiles it, once; `warmUp` moves that to this call.
 * After a device loss the next distortion requests a new device, and
 * `"auto"` counts it as warm again.
 *
 * Never throws for a missing GPU: resolves with undefined when ready, or
 * with the reason distortions would run on CPU: `"gpu-not-registered"`
 * (registerGpuBackend() wasn't called for the container),
 * `"webgpu-unavailable"`, `"no-adapter"`, or the `fallbackReason` of the
 * first warm-up that can't run on the GPU (for example
 * `"unsupported-mapper"`).
 *
 * @param options
 */
export async function prepareGpu(
  options: PrepareGpuOptions = {}
): Promise<GpuFallbackReason | undefined> {
  const { gpu, container = serviceContainer, warmUp = [] } = options;
  if (!container.resolve("GpuBackend")) {
    return "gpu-not-registered";
  }
  const device = await acquireDevice(gpu);
  if (typeof device === "string") {
    return device;
  }
  markPrepared(gpu);

  const service = container.resolve("DistortionService");
  for (const warm of warmUp) {
    // A 2 × 2 output of a 2 × 2 transparent source: compiles the pipeline
    // in the run (the mapper's coefficients don't matter).
    const source = new ImageDataAdapter({
      width: 2,
      height: 2,
      data: new Uint8ClampedArray(16),
    });
    const warmOptions: DistortionServiceOptions = {
      ...warm.options,
      backend: "gpu",
      gpu,
      viewport: { x: 0, y: 0, width: 2, height: 2 },
    };
    const result =
      "args" in warm
        ? await service.distort(source, warm.distortion, warm.args, warmOptions)
        : await service.distort(source, warm.distortion, warmOptions);
    if (result.fallbackReason) {
      return result.fallbackReason;
    }
  }
  return undefined;
}
