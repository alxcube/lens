// Browser runner of the session 4 benchmark (headless Chrome, SwiftShader):
//   BENCH_GROUPS=horizon,tiles npx vitest --run --config bench/vitest.config.bench.ts bench/split.bench-browser.ts
import { it } from "vitest";
import { runSplitBench } from "./gpuSplit";

it("GPU split benchmark", { timeout: 3_600_000 }, async () => {
  const adapter = await navigator.gpu.requestAdapter();
  if (!adapter) {
    throw new Error("No WebGPU adapter");
  }
  const lines = [`Chrome: ${adapter.info.description || adapter.info.vendor}`];
  await runSplitBench(
    navigator.gpu,
    import.meta.env.VITE_BENCH_GROUPS.split(","),
    (line) => lines.push(line)
  );
  console.log(lines.join("\n"));
});
