// Pipeline compilation time of every interpolation × virtual pixel
// combination (Affine mapper). One device: every combination is a different
// shader, so each one compiles (the driver's on-disk shader cache may still
// serve repeated runs: the first run after a driver update is the cold one):
//   npx tsx bench/pipelineCompile.ts
// lavapipe: VK_ICD_FILENAMES=/usr/share/vulkan/icd.d/lvp_icd.json npx tsx bench/pipelineCompile.ts
import { create } from "webgpu";
import { Affine, InterpolationMethod, VirtualPixelMethod } from "../src";
import {
  acquireDevice,
  affineSnippet,
  getPipeline,
  interpolationSnippets,
  virtualPixelSnippets,
} from "../src/gpu";

const gpu = create([]);
const adapter = await gpu.requestAdapter();
console.log(`Dawn: ${adapter?.info.description}`);
const mapper = affineSnippet.compile(new Affine([1, 0, 0, 0, 1, 0]));
const device = await acquireDevice(gpu);
if (typeof device === "string") {
  throw new Error(device);
}
const times: Record<string, number[]> = {};
const all: number[] = [];
for (const [method, interpolation] of interpolationSnippets) {
  for (const [vp, virtualPixel] of virtualPixelSnippets) {
    const start = performance.now();
    await getPipeline(device, { mapper, interpolation, virtualPixel });
    const ms = performance.now() - start;
    (times[InterpolationMethod[method]] ??= []).push(ms);
    all.push(ms);
    void vp;
  }
}
const stats = (v: number[]) => {
  const sorted = [...v].sort((a, b) => a - b);
  const mean = v.reduce((a, b) => a + b, 0) / v.length;
  return `min ${sorted[0].toFixed(1)} median ${sorted[sorted.length >> 1].toFixed(1)} max ${sorted[sorted.length - 1].toFixed(1)} mean ${mean.toFixed(1)}`;
};
console.log(
  `| interpolation | ms over ${Object.keys(VirtualPixelMethod).length / 2} virtual pixel methods |`
);
console.log("|---|---|");
for (const [name, v] of Object.entries(times)) {
  console.log(`| ${name} | ${stats(v)} |`);
}
console.log(`| all ${all.length} | ${stats(all)} |`);
process.exit(0);
