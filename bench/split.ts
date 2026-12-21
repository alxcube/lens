// Node.js runner of the session 4 benchmark (Dawn, the `webgpu` package):
//   npx tsx bench/split.ts [groups...]   (horizon, horizon-single, tiles, split; default all)
// lavapipe: VK_ICD_FILENAMES=/usr/share/vulkan/icd.d/lvp_icd.json npx tsx bench/split.ts
import { create } from "webgpu";
import { runSplitBench, SPLIT_GROUPS } from "./gpuSplit";

const groups = process.argv.slice(2);
const gpu = create([]);
const adapter = await gpu.requestAdapter();
if (!adapter) {
  throw new Error("No WebGPU adapter");
}
console.log(`Node.js ${process.version}, Dawn: ${adapter.info.description}`);
await runSplitBench(
  gpu,
  groups.length ? groups : Object.keys(SPLIT_GROUPS),
  (line) => console.log(line)
);
process.exit(0);
