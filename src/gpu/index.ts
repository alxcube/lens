/**
 * `@alxcube/lens/gpu`: the WebGPU backend. Kept out of the main entry so
 * CPU-only bundles don't carry it. Imports from the main package are shared,
 * not bundled (see vite.config.gpu.ts).
 */
export * from "./acquireDevice";
export * from "./composeShader";
export * from "./dispatchBudget";
export * from "./GpuDistortionProcessor";
export * from "./GpuRun";
export * from "./pipelineCache";
export * from "./registerGpuBackend";
export * from "./snippets";
export * from "./tiling";
export * from "./WebGpuBackend";
