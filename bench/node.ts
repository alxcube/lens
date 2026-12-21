// Node.js runner (Dawn, the `webgpu` package):
//   npx tsx bench/node.ts [sizes...]
// lavapipe: VK_ICD_FILENAMES=/usr/share/vulkan/icd.d/lvp_icd.json npx tsx bench/node.ts
import { create } from "webgpu";
import { runGpuBench, TABLE_HEADER } from "./gpuBench";

const sizes = process.argv.slice(2).map(Number);
const adapter = await create([]).requestAdapter();
if (!adapter) {
  throw new Error("No WebGPU adapter");
}
console.log(`Node.js ${process.version}, Dawn: ${adapter.info.description}`);
console.log(TABLE_HEADER);
await runGpuBench(
  () => create([]),
  sizes.length ? sizes : [256, 1024, 4096],
  Number(process.env.RUNS ?? 3),
  (line) => console.log(line)
);
process.exit(0);
