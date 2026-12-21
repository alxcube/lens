// Browser runner (headless Chrome via vitest browser mode):
//   npx vitest --run --config bench/vitest.config.bench.ts
// LENS_BROWSER_GPU=hardware for the machine's GPU instead of SwiftShader.
import { it } from "vitest";
import { runGpuBench, TABLE_HEADER } from "./gpuBench";

it("GPU vs CPU benchmark", { timeout: 600_000 }, async () => {
  const adapter = await navigator.gpu.requestAdapter();
  if (!adapter) {
    throw new Error("No WebGPU adapter");
  }
  const { vendor, architecture, description } = adapter.info;
  const lines = [
    `Chrome ${navigator.userAgent.match(/Chrome\/([\d.]+)/)?.[1]}: ${[vendor, architecture, description].filter(Boolean).join(" ")}`,
    TABLE_HEADER,
  ];
  await runGpuBench(
    // navigator.gpu is one object, whose device Lens caches: a new wrapper
    // per call makes Lens request a new device (and compile a new pipeline).
    () =>
      ({
        requestAdapter: (options?: GPURequestAdapterOptions) =>
          navigator.gpu.requestAdapter(options),
      }) as GPU,
    [256, 1024, 4096],
    3,
    (line) => lines.push(line)
  );
  console.log(lines.join("\n"));
});
