/**
 * Returns a GPU object of the `webgpu` package (Dawn) with an adapter, or why
 * there is none. Dawn uses Vulkan on Linux: without a GPU, install Mesa's
 * lavapipe (`mesa-vulkan-drivers`) and, if a hardware driver is installed but
 * unusable, select lavapipe with
 * `VK_ICD_FILENAMES=/usr/share/vulkan/icd.d/lvp_icd.json`.
 * Set `LENS_GPU_TESTS=0` to skip GPU specs, or `LENS_GPU_TESTS=require` (CI)
 * to fail instead of skipping them when there is no adapter.
 */
export async function getNodeTestGpu(): Promise<
  { gpu: GPU; adapter: string } | { skipReason: string }
> {
  const gpu = await findNodeTestGpu();
  if ("skipReason" in gpu && process.env.LENS_GPU_TESTS === "require") {
    throw new Error(
      `LENS_GPU_TESTS=require, but the Node.js GPU specs can't run: ${gpu.skipReason}`
    );
  }
  return gpu;
}

async function findNodeTestGpu(): Promise<
  { gpu: GPU; adapter: string } | { skipReason: string }
> {
  if (process.env.LENS_GPU_TESTS === "0") {
    return { skipReason: "LENS_GPU_TESTS=0" };
  }
  let create: (flags: string[]) => GPU;
  try {
    // Non-literal specifier: the package's @webgpu/types conflict with the
    // WebGPU types of TypeScript's lib.dom.
    const specifier = "webgpu";
    ({ create } = (await import(/* @vite-ignore */ specifier)) as unknown as {
      create: (flags: string[]) => GPU;
    });
  } catch (e) {
    return { skipReason: `webgpu package unavailable (${String(e)})` };
  }
  try {
    const gpu = create([]);
    const adapter = await gpu.requestAdapter();
    if (!adapter) {
      return { skipReason: "no WebGPU adapter" };
    }
    const { vendor, architecture, description } = adapter.info;
    return {
      gpu,
      adapter: `Dawn: ${description || `${vendor} ${architecture}`}`,
    };
  } catch (e) {
    return { skipReason: `no WebGPU adapter (${String(e)})` };
  }
}
