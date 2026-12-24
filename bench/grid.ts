// GridMapper in a map app's workload (Terra Cognita): many small outputs in
// a row, each with its own new GridMapper.fromMapper() table of a
// projection-like mapping, on CPU and on GPU (warm, after prepareGpu()).
//   npx tsx bench/grid.ts [jobs]
// lavapipe: VK_ICD_FILENAMES=/usr/share/vulkan/icd.d/lvp_icd.json npx tsx bench/grid.ts
import { create } from "webgpu";
import {
  distort,
  type DistortionServiceOptions,
  GridMapper,
  ImageDataAdapter,
  VirtualPixelMethod,
} from "../src";
import { prepareGpu, registerGpuBackend } from "../src/gpu/internal";
import { createGpuTestImage } from "../spec/helper/gpuCpuComparison";
import { wrapGpu } from "../spec/helper/gpuDeviceProxy";
import {
  EwaFunctionMapper,
  lambertLike,
  type MappingFunction,
} from "../spec/helper/gridMappings";

const jobs = Number(process.argv[2] ?? 200);
const cpuJobs = Number(process.env.CPU_JOBS ?? 20);

/**
 * Projection-like mapping onto the 1024 × 768 source.
 */
const projection: MappingFunction = (x, y) => {
  const [u, v] = lambertLike(x * 0.6, y * 0.6);
  return [u * 2, v * 2];
};

let modules = 0;
const gpu = wrapGpu(create([]), () => ({
  onCreateShaderModule: () => {
    modules++;
  },
}));
const adapter = await create([]).requestAdapter();
console.log(
  `Node.js ${process.version}, Dawn: ${adapter?.info.description ?? "none"}`
);
registerGpuBackend();
const source = new ImageDataAdapter(createGpuTestImage(1024, 768));

/**
 * Builds the table of job k (its own viewport) and distorts.
 */
async function job(
  k: number,
  size: number,
  backend: "cpu" | "gpu" | "auto",
  options: DistortionServiceOptions
): Promise<{ table: number; distort: number; backend: string }> {
  const viewport = {
    x: (k * 37) % 200,
    y: (k * 23) % 150,
    width: size,
    height: size,
  };
  const t0 = performance.now();
  const mapper = GridMapper.fromMapper(
    new EwaFunctionMapper(projection),
    viewport
  );
  const t1 = performance.now();
  const result = await distort(source, mapper, {
    virtualPixelMethod: VirtualPixelMethod.EDGE,
    ...options,
    viewport,
    backend,
    gpu,
  });
  const t2 = performance.now();
  return { table: t1 - t0, distort: t2 - t1, backend: result.backend };
}

const median = (values: number[]) =>
  [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];

console.log(
  "| output | resampler | table build (ms) | CPU (ms/job) | GPU warm (ms/job) | speed-up | pipelines compiled in the jobs |"
);
console.log("| --- | --- | --- | --- | --- | --- | --- |");
for (const size of [256, 512]) {
  for (const [label, options] of [
    ["point, Bilinear", { preferredResampler: "point" }],
    ["EWA RobidouxSharp", { preferredResampler: "ewa" }],
  ] as [string, DistortionServiceOptions][]) {
    const prepared = await prepareGpu({
      gpu,
      warmUp: [
        {
          distortion: GridMapper.fromMapper(new EwaFunctionMapper(projection), {
            width: 16,
            height: 16,
          }),
          options: { virtualPixelMethod: VirtualPixelMethod.EDGE, ...options },
        },
      ],
    });
    if (prepared) {
      throw new Error(`prepareGpu(): ${prepared}`);
    }
    const before = modules;
    const gpuTimes: number[] = [];
    const tableTimes: number[] = [];
    for (let k = 0; k < jobs; k++) {
      const r = await job(k, size, "auto", options);
      if (r.backend !== "gpu") {
        throw new Error(`job ${k} ran on ${r.backend}`);
      }
      gpuTimes.push(r.distort);
      tableTimes.push(r.table);
    }
    const compiled = modules - before;
    const cpuTimes: number[] = [];
    for (let k = 0; k < cpuJobs; k++) {
      cpuTimes.push((await job(k, size, "cpu", options)).distort);
    }
    const cpu = median(cpuTimes);
    const gpuMs = median(gpuTimes);
    console.log(
      `| ${size}² | ${label} | ${median(tableTimes).toFixed(1)} | ${cpu.toFixed(1)} | ${gpuMs.toFixed(2)} | ${(cpu / gpuMs).toFixed(0)}× | ${compiled} |`
    );
  }
}
process.exit(0);
