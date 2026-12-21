// CPU vs GPU benchmark core: a distortion per case (Affine rotation,
// Perspective, Polynomial, Shepards; interpolation × virtual pixel cases),
// point resampler, Bilinear and Edge unless the case says otherwise,
// output = source size. Shared by the Node.js (Dawn) and browser runners;
// see bench/README.md.
import {
  distort,
  ImageDataAdapter,
  InterpolationMethod,
  type ReversePixelMapperFactoriesPoolKeyMap,
  serviceContainer,
  VirtualPixelMethod,
} from "../src";
import {
  acquireDevice,
  encodeParams,
  findMapperSnippet,
  getPipeline,
  interpolationSnippets,
  type MapperProgram,
  PARAMS_SIZE,
  registerGpuBackend,
  type ShaderComponents,
  virtualPixelSnippets,
  WORKGROUP_SIZE,
} from "../src/gpu";
import { createGpuTestImage } from "../spec/helper/gpuCpuComparison";

const OPTIONS = {
  preferredResampler: "point",
  interpolationMethod: InterpolationMethod.BILINEAR,
  virtualPixelMethod: VirtualPixelMethod.EDGE,
} as const;

/**
 * A benchmarked distortion; arguments by image size.
 */
export interface BenchCase {
  name: string;
  distortion: keyof ReversePixelMapperFactoriesPoolKeyMap;
  args: (size: number) => number[];
  /** Default Bilinear. */
  interpolationMethod?: InterpolationMethod;
  /** Default Edge. */
  virtualPixelMethod?: VirtualPixelMethod;
}

/**
 * Interpolation × virtual pixel case: SRT scale-down x0.6, rotated 30°, so
 * the virtual pixels around the source are in view.
 *
 * @param interpolationMethod
 * @param virtualPixelMethod
 */
function samplingCase(
  interpolationMethod: InterpolationMethod,
  virtualPixelMethod: VirtualPixelMethod
): BenchCase {
  return {
    name: `${InterpolationMethod[interpolationMethod]} + ${VirtualPixelMethod[virtualPixelMethod]} (SRT x0.6, 30°)`,
    distortion: "SRT",
    args: () => [0.6, 30],
    interpolationMethod,
    virtualPixelMethod,
  };
}

/**
 * Distortion options of a case.
 *
 * @param benchCase
 */
function options(benchCase: BenchCase) {
  return {
    ...OPTIONS,
    interpolationMethod:
      benchCase.interpolationMethod ?? OPTIONS.interpolationMethod,
    virtualPixelMethod:
      benchCase.virtualPixelMethod ?? OPTIONS.virtualPixelMethod,
  };
}

/**
 * Shader components of a case.
 *
 * @param benchCase
 * @param size
 */
function components(benchCase: BenchCase, size: number): ShaderComponents {
  const { interpolationMethod, virtualPixelMethod } = options(benchCase);
  return {
    mapper: mapperProgram(benchCase, size),
    interpolation: interpolationSnippets.get(interpolationMethod)!,
    virtualPixel: virtualPixelSnippets.get(virtualPixelMethod)!,
  };
}

/**
 * Control points [u, v, x, y] of a smooth warp on a columns × rows grid.
 *
 * @param size
 * @param columns
 * @param rows
 */
function warp(size: number, columns: number, rows: number): number[] {
  const points: number[] = [];
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < columns; i++) {
      const u = (i * (size - 1)) / (columns - 1);
      const v = (j * (size - 1)) / (rows - 1);
      const nu = u / size;
      const nv = v / size;
      points.push(
        u,
        v,
        u + size * 0.08 * Math.sin(nv * 3 + nu) + size * 0.05 * nu * nu,
        v + size * 0.06 * Math.cos(nu * 4) - size * 0.04 * nu * nv
      );
    }
  }
  return points;
}

/**
 * Benchmark cases.
 */
export const BENCH_CASES: Record<string, BenchCase> = {
  affine: { name: "Affine (SRT 30°)", distortion: "SRT", args: () => [1, 30] },
  perspective: {
    name: "Perspective",
    distortion: "Perspective",
    args: (s) =>
      [0, 0, 0.05, 0.03, 1, 0, 0.9, 0.1, 0, 1, 0.05, 0.95, 1, 1, 0.95, 0.9].map(
        (v) => v * (s - 1)
      ),
  },
  polynomial: {
    name: "Polynomial order 3",
    distortion: "Polynomial",
    args: (s) => [3, ...warp(s, 5, 4)],
  },
  shepards: {
    name: "Shepards, 25 points",
    distortion: "Shepards",
    args: (s) => warp(s, 5, 5),
  },
  "catrom-tile": samplingCase(
    InterpolationMethod.CATROM,
    VirtualPixelMethod.TILE
  ),
  "catrom-mirror": samplingCase(
    InterpolationMethod.CATROM,
    VirtualPixelMethod.MIRROR
  ),
  "spline-tile": samplingCase(
    InterpolationMethod.SPLINE,
    VirtualPixelMethod.TILE
  ),
  "spline-mirror": samplingCase(
    InterpolationMethod.SPLINE,
    VirtualPixelMethod.MIRROR
  ),
  "mesh-tile": samplingCase(InterpolationMethod.MESH, VirtualPixelMethod.TILE),
  "mesh-mirror": samplingCase(
    InterpolationMethod.MESH,
    VirtualPixelMethod.MIRROR
  ),
};

/**
 * One benchmark row, times in ms.
 */
export interface BenchRow {
  size: number;
  /** CPU distort(), best of runs. */
  cpu: number;
  /** First GPU distort() on a fresh GPU object: device, pipeline, run. */
  gpuFirstCall: number;
  /** Of which: device request. */
  device: number;
  /** Of which: pipeline creation (createComputePipelineAsync). */
  pipeline: number;
  /** Warm GPU distort(), best of runs: upload, dispatch, readback, write. */
  gpu: number;
  /** Dispatch alone on resident buffers, best of runs. */
  kernel: number;
  /** Upload + readback of the image alone (no dispatch), best of runs. */
  transfer: number;
}

/**
 * Returns the mapper program of a case for given size.
 *
 * @param benchCase
 * @param size
 */
function mapperProgram(benchCase: BenchCase, size: number): MapperProgram {
  const viewport = image(size).getViewport();
  const mapper = serviceContainer
    .resolve("ReversePixelMapperResolver")
    .resolve(benchCase.distortion, benchCase.args(size) as never, viewport);
  const snippet = findMapperSnippet(mapper);
  if (!snippet) {
    throw new Error(`No GPU snippet for ${benchCase.name}`);
  }
  return snippet.compile(mapper);
}

const now = () => performance.now();

async function best<T>(
  runs: number,
  fn: (input: T) => Promise<unknown>,
  setup: () => T = () => undefined as T
): Promise<number> {
  let min = Infinity;
  for (let i = 0; i < runs; i++) {
    const input = setup();
    const start = now();
    await fn(input);
    min = Math.min(min, now() - start);
  }
  return min;
}

/**
 * Test images by size, generated once.
 */
const images = new Map<number, ReturnType<typeof createGpuTestImage>>();

/**
 * Returns a fresh adapter over a copy of the test image (not timed).
 *
 * @param size
 */
function image(size: number): ImageDataAdapter {
  let source = images.get(size);
  if (!source) {
    source = createGpuTestImage(size, size);
    images.set(size, source);
  }
  return new ImageDataAdapter({ ...source, data: source.data.slice() });
}

/**
 * Measures dispatch time with resident buffers, and the upload + readback
 * of the same bytes with no dispatch.
 */
async function measureDevice(
  device: GPUDevice,
  benchCase: BenchCase,
  size: number,
  runs: number
): Promise<{ kernel: number; transfer: number }> {
  const shader = components(benchCase, size);
  const program = shader.mapper as MapperProgram;
  const { pipeline, layout } = await getPipeline(device, shader);
  const coefficients = new Float32Array(
    program.coefficients({ viewport: image(size).getViewport(), scaling: 1 })
  );
  const bytes = size * size * 4;
  const rgba = image(size).readRgba();
  const buffer = (usage: number, s = bytes) =>
    device.createBuffer({ size: s, usage });
  const params = buffer(0x40 | 0x08, PARAMS_SIZE);
  const src = buffer(0x80 | 0x08);
  const coeffs = buffer(0x80 | 0x08, coefficients.byteLength);
  const dst = buffer(0x80 | 0x04);
  const read = buffer(0x01 | 0x08);
  device.queue.writeBuffer(
    params,
    0,
    encodeParams({
      matte: [0, 0, 0, 0],
      background: [0, 0, 0, 0],
      outOrigin: [0, 0],
      srcOffset: [0, 0],
      outSize: [size, size],
      srcSize: [size, size],
      scaling: 1,
    })
  );
  device.queue.writeBuffer(coeffs, 0, coefficients);
  device.queue.writeBuffer(src, 0, rgba);
  const bindGroup = device.createBindGroup({
    layout,
    entries: [params, src, coeffs, dst].map((b, binding) => ({
      binding,
      resource: { buffer: b },
    })),
  });
  const n = Math.ceil(size / WORKGROUP_SIZE);
  const dispatch = async () => {
    const encoder = device.createCommandEncoder();
    const pass = encoder.beginComputePass();
    pass.setPipeline(pipeline);
    pass.setBindGroup(0, bindGroup);
    pass.dispatchWorkgroups(n, n);
    pass.end();
    device.queue.submit([encoder.finish()]);
    await device.queue.onSubmittedWorkDone();
  };
  await dispatch();
  const kernel = await best(runs, dispatch);
  const transfer = await best(runs, async () => {
    device.queue.writeBuffer(src, 0, rgba);
    const encoder = device.createCommandEncoder();
    encoder.copyBufferToBuffer(dst, 0, read, 0, bytes);
    device.queue.submit([encoder.finish()]);
    await read.mapAsync(0x0001);
    read.unmap();
  });
  [params, src, coeffs, dst, read].forEach((b) => b.destroy());
  return { kernel, transfer };
}

/**
 * Runs the benchmark.
 *
 * @param createGpu Returns a fresh GPU object (for the first-call times).
 * @param sizes Image sizes (square).
 * @param runs Runs per measurement (best is kept).
 * @param log
 * @param benchCase
 */
export async function runGpuBench(
  createGpu: () => GPU,
  sizes: number[],
  runs: number,
  log: (line: string) => void,
  benchCase: BenchCase = BENCH_CASES.affine
): Promise<BenchRow[]> {
  registerGpuBackend();
  const rows: BenchRow[] = [];
  const { distortion } = benchCase;
  const OPTIONS = options(benchCase);
  for (const size of sizes) {
    const ARGS = benchCase.args(size) as never;
    const cpu = await best(
      runs,
      (input: ImageDataAdapter) => distort(input, distortion, ARGS, OPTIONS),
      () => image(size)
    );

    // First call on a fresh GPU object: device and pipeline are not cached.
    const gpu = createGpu();
    const firstImage = image(size);
    const start = now();
    const first = await distort(firstImage, distortion, ARGS, {
      ...OPTIONS,
      backend: "gpu",
      gpu,
    });
    const gpuFirstCall = now() - start;
    if (first.backend !== "gpu") {
      throw new Error(`GPU fell back to CPU: ${first.fallbackReason}`);
    }

    // The same steps separately, on another fresh GPU object.
    const gpu2 = createGpu();
    let t = now();
    const device = await acquireDevice(gpu2);
    if (typeof device === "string") {
      throw new Error(device);
    }
    const deviceTime = now() - t;
    t = now();
    await getPipeline(device, components(benchCase, size));
    const pipelineTime = now() - t;

    const warm = await best(
      runs,
      (input: ImageDataAdapter) =>
        distort(input, distortion, ARGS, { ...OPTIONS, backend: "gpu", gpu }),
      () => image(size)
    );
    const { kernel, transfer } = await measureDevice(
      device,
      benchCase,
      size,
      runs
    );
    const row: BenchRow = {
      size,
      cpu,
      gpuFirstCall,
      device: deviceTime,
      pipeline: pipelineTime,
      gpu: warm,
      kernel,
      transfer,
    };
    rows.push(row);
    log(formatRow(row));
  }
  return rows;
}

/**
 * Markdown table header.
 */
export const TABLE_HEADER =
  "| size | CPU | GPU first call | device | pipeline | GPU warm | kernel | transfer | speed-up (warm) |\n" +
  "|---|---|---|---|---|---|---|---|---|";

/**
 * Formats a row as a markdown table row.
 *
 * @param row
 */
export function formatRow(row: BenchRow): string {
  const ms = (v: number) => (v < 10 ? v.toFixed(2) : v.toFixed(0));
  return `| ${row.size}² | ${ms(row.cpu)} | ${ms(row.gpuFirstCall)} | ${ms(row.device)} | ${ms(row.pipeline)} | ${ms(row.gpu)} | ${ms(row.kernel)} | ${ms(row.transfer)} | ${(row.cpu / row.gpu).toFixed(1)}× |`;
}
