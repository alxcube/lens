/**
 * `GPUBufferUsage` flags. The globals exist only where WebGPU is built in (in
 * Node.js the `webgpu` package exports them separately), so Lens uses the
 * values from the WebGPU spec.
 * @internal
 */
export const BUFFER_USAGE = {
  MAP_READ: 0x0001,
  COPY_SRC: 0x0004,
  COPY_DST: 0x0008,
  UNIFORM: 0x0040,
  STORAGE: 0x0080,
} as const;

/**
 * `GPUMapMode.READ`.
 * @internal
 */
export const MAP_MODE_READ = 0x0001;

/**
 * `GPUShaderStage.COMPUTE`.
 * @internal
 */
export const SHADER_STAGE_COMPUTE = 0x4;
