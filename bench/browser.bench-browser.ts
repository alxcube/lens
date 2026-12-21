// Browser runner (headless Chrome via vitest browser mode):
//   npx vitest --run --config bench/vitest.config.bench.ts
// LENS_BROWSER_GPU=hardware for the machine's GPU instead of SwiftShader.
// BENCH_CASES=affine,perspective,polynomial,shepards (default affine),
// BENCH_SIZES=256,1024,4096 (the default).
import { it } from "vitest";
import { BENCH_CASES, runGpuBench, TABLE_HEADER } from "./gpuBench";

it("GPU vs CPU benchmark", { timeout: 1_800_000 }, async () => {
  const adapter = await navigator.gpu.requestAdapter();
  if (!adapter) {
    throw new Error("No WebGPU adapter");
  }
  const { vendor, architecture, description } = adapter.info;
  const lines = [
    `Chrome ${navigator.userAgent.match(/Chrome\/([\d.]+)/)?.[1]}: ${[vendor, architecture, description].filter(Boolean).join(" ")}`,
  ];
  for (const [key, benchCase] of Object.entries(BENCH_CASES)) {
    // Set by vitest.config.bench.ts from BENCH_CASES (default affine).
    if (!import.meta.env.VITE_BENCH_CASES.split(",").includes(key)) {
      continue;
    }
    lines.push("", benchCase.name, "", TABLE_HEADER);
    await runGpuBench(
      // navigator.gpu is one object, whose device Lens caches: a new wrapper
      // per call makes Lens request a new device (and compile a new pipeline).
      () =>
        ({
          requestAdapter: (options?: GPURequestAdapterOptions) =>
            navigator.gpu.requestAdapter(options),
        }) as GPU,
      import.meta.env.VITE_BENCH_SIZES.split(",").map(Number),
      3,
      (line) => lines.push(line),
      benchCase
    );
  }
  console.log(lines.join("\n"));
});
