/**
 * Returns `navigator.gpu` with an adapter, or why there is none. Headless
 * Chrome needs `--enable-unsafe-webgpu` (set in vitest.config.browser.ts),
 * which gives the SwiftShader adapter; WebGPU also needs a secure context
 * (localhost is one). With `LENS_GPU_TESTS=require` (CI) a missing adapter
 * throws instead, so the GPU specs can't be skipped silently.
 */
export async function getBrowserTestGpu(): Promise<
  { gpu: GPU; adapter: string } | { skipReason: string }
> {
  const gpu = await findBrowserTestGpu();
  if (
    "skipReason" in gpu &&
    (import.meta as unknown as { env: Record<string, string | undefined> }).env
      .LENS_GPU_TESTS === "require"
  ) {
    throw new Error(
      `LENS_GPU_TESTS=require, but the browser GPU specs can't run: ${gpu.skipReason}`
    );
  }
  return gpu;
}

async function findBrowserTestGpu(): Promise<
  { gpu: GPU; adapter: string } | { skipReason: string }
> {
  if (!navigator.gpu) {
    return { skipReason: "no navigator.gpu" };
  }
  try {
    const adapter = await navigator.gpu.requestAdapter();
    if (!adapter) {
      return { skipReason: "no WebGPU adapter" };
    }
    const { vendor, architecture, description } = adapter.info;
    return {
      gpu: navigator.gpu,
      adapter: `Chrome: ${[vendor, architecture, description].filter(Boolean).join(" ")}`,
    };
  } catch (e) {
    return { skipReason: `no WebGPU adapter (${String(e)})` };
  }
}
