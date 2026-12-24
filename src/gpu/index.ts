/**
 * `@alxcube/lens/gpu`: the WebGPU backend. Kept out of the main entry so
 * CPU-only bundles don't carry it. Imports from the main package are shared,
 * not bundled (see vite.config.gpu.ts).
 *
 * The public API of the subpath is `registerGpuBackend()` and
 * `prepareGpu()` (with its option types); the backend's
 * options and results are typed in the main package (`DistortionBackend`,
 * `GpuOption`, `GpuFallbackReason`, `DistortionResult.backend`). Specs and
 * bench tools use the internals through src/gpu/internal.ts.
 */
export {
  prepareGpu,
  type PrepareGpuOptions,
  type PrepareGpuWarmUp,
} from "./prepareGpu";
export { registerGpuBackend } from "./registerGpuBackend";
