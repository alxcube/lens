import { serviceContainer } from "../../src";
import { registerGpuBackend } from "../../src/gpu";

/**
 * Backend the compare run uses for Lens: `COMPARE_BACKEND` (set by
 * `npm run compare -- --backend gpu`), CPU by default.
 */
export type CompareBackend = "cpu" | "gpu";

/**
 * Backend of this run.
 */
export const compareBackend: CompareBackend =
  process.env.COMPARE_BACKEND === "gpu" ? "gpu" : "cpu";

let gpuPromise: Promise<{ gpu: GPU; adapter: string }> | undefined;

/**
 * Registers the WebGPU backend in the global container and returns the GPU
 * object of the `webgpu` package (Dawn) with the adapter's name. Throws when
 * there is no WebGPU adapter: a GPU run without a GPU must fail, never pass
 * on CPU. Dawn uses Vulkan on Linux; without a GPU, install Mesa's lavapipe
 * (`mesa-vulkan-drivers`) and set
 * `VK_ICD_FILENAMES=/usr/share/vulkan/icd.d/lvp_icd.json`.
 */
export function getCompareGpu(): Promise<{ gpu: GPU; adapter: string }> {
  gpuPromise ??= (async () => {
    // Non-literal specifier: the package's @webgpu/types conflict with the
    // WebGPU types of TypeScript's lib.dom.
    const specifier = "webgpu";
    const { create } = (await import(
      /* @vite-ignore */ specifier
    )) as unknown as { create: (flags: string[]) => GPU };
    const gpu = create([]);
    const adapter = await gpu.requestAdapter();
    if (!adapter) {
      throw new Error(
        "compare --backend gpu: no WebGPU adapter (Dawn). Without a GPU, " +
          "install mesa-vulkan-drivers and set " +
          "VK_ICD_FILENAMES=/usr/share/vulkan/icd.d/lvp_icd.json"
      );
    }
    const { vendor, architecture, description } = adapter.info;
    registerGpuBackend(serviceContainer);
    return {
      gpu,
      adapter: `Dawn: ${description || `${vendor} ${architecture}`}`,
    };
  })();
  return gpuPromise;
}
