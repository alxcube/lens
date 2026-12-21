// Node.js runner (Dawn, the `webgpu` package):
//   npx tsx bench/node.ts [sizes...]
// BENCH_CASES=affine,perspective,polynomial,shepards (default affine).
// lavapipe: VK_ICD_FILENAMES=/usr/share/vulkan/icd.d/lvp_icd.json npx tsx bench/node.ts
import { create } from "webgpu";
import { BENCH_CASES, runGpuBench, TABLE_HEADER } from "./gpuBench";

const sizes = process.argv.slice(2).map(Number);
const adapter = await create([]).requestAdapter();
if (!adapter) {
  throw new Error("No WebGPU adapter");
}
console.log(`Node.js ${process.version}, Dawn: ${adapter.info.description}`);
for (const key of (process.env.BENCH_CASES ?? "affine").split(",")) {
  const benchCase = BENCH_CASES[key];
  if (!benchCase) {
    throw new Error(`Unknown case ${key}: ${Object.keys(BENCH_CASES)}`);
  }
  console.log(`\n${benchCase.name}\n\n${TABLE_HEADER}`);
  await runGpuBench(
    () => create([]),
    sizes.length ? sizes : [256, 1024, 4096],
    Number(process.env.RUNS ?? 3),
    (line) => console.log(line),
    benchCase
  );
}
process.exit(0);
