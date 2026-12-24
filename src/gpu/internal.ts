/**
 * Everything in src/gpu, for specs and bench tools. Not part of the public
 * API: the `@alxcube/lens/gpu` subpath exports only what src/gpu/index.ts
 * does.
 * @internal
 */
export * from "./acquireDevice";
export * from "./composeShader";
export * from "./dispatchBudget";
export * from "./GpuDistortionProcessor";
export * from "./GpuRun";
export * from "./pipelineCache";
export * from "./prepareGpu";
export * from "./registerGpuBackend";
export * from "./snippets";
export * from "./tiling";
export * from "./WebGpuBackend";

import type { ServiceContainer } from "../service-container";
import { WebGpuBackend, type WebGpuBackendOptions } from "./WebGpuBackend";

/**
 * Registers the WebGPU backend with internal options: lowered run limits
 * (to exercise tiling and dispatch splitting on small images) and run
 * statistics. For specs and bench tools; `@alxcube/lens/gpu` exports only
 * registerGpuBackend(), without options.
 *
 * @internal
 * @param container
 * @param options
 */
export function registerGpuBackendWithOptions(
  container: ServiceContainer,
  options: WebGpuBackendOptions
): void {
  container.register("GpuBackend", new WebGpuBackend(options));
}
