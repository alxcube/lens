// Measures GPU vs CPU differences of the comparison spec cases (Dawn):
//   npx tsx bench/measureGpuCases.ts [name filter]
// lavapipe: VK_ICD_FILENAMES=/usr/share/vulkan/icd.d/lvp_icd.json npx tsx bench/measureGpuCases.ts
import { create } from "webgpu";
import { InterpolationMethod } from "../src";
import { registerGpuBackend } from "../src/gpu/internal";
import { GPU_CASES, measureGpuCase } from "../spec/helper/gpuCpuComparison";

const filter = process.argv[2] ?? "";
const gpu = create([]);
const adapter = await gpu.requestAdapter();
console.log(`Dawn: ${adapter?.info.description}`);
registerGpuBackend();
const pct = (x: number) => `${(x * 100).toFixed(3)}%`;
for (const testCase of GPU_CASES) {
  if (!testCase.name.includes(filter)) {
    continue;
  }
  const bilinear = await measureGpuCase(
    testCase,
    InterpolationMethod.BILINEAR,
    gpu
  );
  const nearest = await measureGpuCase(
    testCase,
    InterpolationMethod.NEAREST,
    gpu
  );
  const b = bilinear.diff;
  console.log(
    `${testCase.name}: ${bilinear.gpu.backend}${bilinear.gpu.fallbackReason ?? ""} ` +
      `bilinear max ${b.maxChannelDiff} beyond ${pct(b.pixelsBeyondTolerance)} mean ${b.meanChannelDiff.toFixed(4)} differing ${pct(b.differingPixels)}; ` +
      `nearest differing ${pct(nearest.diff.differingPixels)}; ` +
      `matte ${pct(bilinear.matte.mattePixels)} mismatched ${pct(bilinear.matte.mismatched)} interior ${pct(bilinear.matte.interiorMismatched)} ` +
      `(nearest ${pct(nearest.matte.mismatched)}/${pct(nearest.matte.interiorMismatched)})`
  );
}
process.exit(0);
