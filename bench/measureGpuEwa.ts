// Measures GPU vs CPU EWA differences of the comparison spec cases
// (spec/helper/gpuEwaComparison.ts) on Dawn:
//   npx tsx bench/measureGpuEwa.ts [name filter]
// lavapipe: VK_ICD_FILENAMES=/usr/share/vulkan/icd.d/lvp_icd.json npx tsx bench/measureGpuEwa.ts
// Prints per case: the straight max channel difference, the composited
// difference (compareComposited()), the pixels beyond tolerance (count and
// share), the mean channel difference and the matte mismatches.
import { create } from "webgpu";
import { InterpolationMethod } from "../src";
import { registerGpuBackend } from "../src/gpu/internal";
import {
  GPU_CASES,
  type GpuCase,
  measureGpuCase,
  SAMPLING_CASES,
  withVirtualPixels,
} from "../spec/helper/gpuCpuComparison";
import {
  compareComposited,
  EWA_CASES,
  EWA_FILTERS,
  EWA_VIRTUAL_PIXEL_METHODS,
  withEwa,
} from "../spec/helper/gpuEwaComparison";

const nameFilter = process.argv[2] ?? "";
const gpu = create([]);
const adapter = await gpu.requestAdapter();
console.log(`Dawn: ${adapter?.info.description}`);
registerGpuBackend();

const cases: GpuCase[] = [
  ...GPU_CASES.map((testCase) => withEwa(testCase)),
  ...EWA_CASES.flatMap((testCase) =>
    EWA_FILTERS.map((filter) => ({
      ...withEwa(testCase, filter),
      name: `${testCase.name}, ${filter.name}`,
    }))
  ),
  ...SAMPLING_CASES.flatMap((testCase) =>
    EWA_VIRTUAL_PIXEL_METHODS.map((method) =>
      withEwa(withVirtualPixels(testCase, method))
    )
  ),
];
const pct = (x: number) => `${(x * 100).toFixed(3)}%`;
for (const testCase of cases) {
  if (!testCase.name.includes(nameFilter)) {
    continue;
  }
  const result = await measureGpuCase(
    testCase,
    InterpolationMethod.BILINEAR,
    gpu
  );
  const cpuImage = result.cpu.image.getResource();
  const composited = compareComposited(
    cpuImage,
    result.gpu.image.getResource()
  );
  const pixels = cpuImage.width * cpuImage.height;
  const d = result.diff;
  console.log(
    `${testCase.name}: ${result.gpu.backend}${result.gpu.fallbackReason ?? ""} ` +
      `max ${d.maxChannelDiff} composited ${composited.maxDiff.toFixed(2)} ` +
      `beyond ${Math.round(composited.pixelsBeyondTolerance * pixels)} px ` +
      `(${pct(composited.pixelsBeyondTolerance)}) mean ${d.meanChannelDiff.toFixed(4)} ` +
      `differing ${pct(d.differingPixels)}; matte ${pct(result.matte.mattePixels)} ` +
      `mismatched ${pct(result.matte.mismatched)} interior ${pct(result.matte.interiorMismatched)}; ` +
      `cpu ${result.cpu.duration} ms gpu ${result.gpu.duration} ms`
  );
}
process.exit(0);
