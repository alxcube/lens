import type { ServiceContainer } from "../service-container";
import { serviceContainer } from "../serviceContainer";
import { WebGpuBackend, type WebGpuBackendOptions } from "./WebGpuBackend";

/**
 * Registers the WebGPU backend, so that distortions with `backend: "gpu"` (or
 * `"auto"`) run on GPU where they can. Call it once, before distorting; calling it again
 * replaces the backend (and its device and pipeline caches stay valid).
 *
 * @param container Container to register in; defaults to the global one
 *   that `distort()` uses.
 * @param options Internal options (tests).
 */
export function registerGpuBackend(
  container: ServiceContainer = serviceContainer,
  options?: WebGpuBackendOptions
): void {
  container.register("GpuBackend", new WebGpuBackend(options));
}
