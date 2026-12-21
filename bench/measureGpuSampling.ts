// Measures GPU vs CPU differences of the interpolation × virtual pixel
// comparison cases (Dawn):
//   npx tsx bench/measureGpuSampling.ts [name filter]
// lavapipe: VK_ICD_FILENAMES=/usr/share/vulkan/icd.d/lvp_icd.json npx tsx bench/measureGpuSampling.ts
import { create } from "webgpu";
import { InterpolationMethod, VirtualPixelMethod } from "../src";
import { registerGpuBackend } from "../src/gpu/internal";
import {
  DETERMINISTIC_VIRTUAL_PIXEL_METHODS,
  INTERPOLATION_COMPARISON,
  measureGpuCase,
  REPRESENTATIVE_VIRTUAL_PIXEL_METHODS,
  SAMPLING_CASES,
  withVirtualPixels,
} from "../spec/helper/gpuCpuComparison";

const filter = process.argv[2] ?? "";
const gpu = create([]);
const adapter = await gpu.requestAdapter();
console.log(`Dawn: ${adapter?.info.description}`);
registerGpuBackend();
const pct = (x: number) => `${(x * 100).toFixed(3)}%`;

const runs: [InterpolationMethod, VirtualPixelMethod][] = [];
for (const method of INTERPOLATION_COMPARISON.keys()) {
  for (const vp of REPRESENTATIVE_VIRTUAL_PIXEL_METHODS) {
    runs.push([method, vp]);
  }
}
for (const vp of DETERMINISTIC_VIRTUAL_PIXEL_METHODS) {
  if (!REPRESENTATIVE_VIRTUAL_PIXEL_METHODS.includes(vp)) {
    runs.push(
      [InterpolationMethod.NEAREST, vp],
      [InterpolationMethod.BILINEAR, vp]
    );
  }
}
for (const base of SAMPLING_CASES) {
  for (const [method, vp] of runs) {
    const testCase = withVirtualPixels(base, vp);
    const label = `${testCase.name}, ${InterpolationMethod[method]}`;
    if (!label.includes(filter)) {
      continue;
    }
    const {
      gpu: result,
      diff,
      matte,
    } = await measureGpuCase(testCase, method, gpu);
    console.log(
      `${label}: ${result.backend}${result.fallbackReason ?? ""} max ${diff.maxChannelDiff} ` +
        `mean ${diff.meanChannelDiff.toFixed(4)} differing ${pct(diff.differingPixels)} ` +
        `beyond ${pct(diff.pixelsBeyondTolerance)} matte ${pct(matte.mismatched)}/${pct(matte.interiorMismatched)}`
    );
  }
}
process.exit(0);
