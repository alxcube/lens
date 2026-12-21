// CPU vs GPU benchmark core: Affine (SRT rotation), point resampler,
// Bilinear, Edge, output = source size. Shared by the Node.js (Dawn) and
// browser runners; see bench/README.md.
import {
  distort,
  ImageDataAdapter,
  InterpolationMethod,
  VirtualPixelMethod,
} from "../src";
import {
  acquireDevice,
  affineSnippet,
  bilinearSnippet,
  edgeSnippet,
  encodeParams,
  getPipeline,
  PARAMS_SIZE,
  registerGpuBackend,
  WORKGROUP_SIZE,
} from "../src/gpu";
import { createGpuTestImage } from "../spec/helper/gpuCpuComparison";

const OPTIONS = {
  preferredResampler: "point",
  interpolationMethod: InterpolationMethod.BILINEAR,
  virtualPixelMethod: VirtualPixelMethod.EDGE,
} as const;
const ARGS = [1, 30];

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
  size: number,
  runs: number
): Promise<{ kernel: number; transfer: number }> {
  const { pipeline, layout } = await getPipeline(device, {
    mapper: affineSnippet,
    virtualPixel: edgeSnippet,
    interpolation: bilinearSnippet,
  });
  const bytes = size * size * 4;
  const rgba = image(size).readRgba();
  const buffer = (usage: number, s = bytes) =>
    device.createBuffer({ size: s, usage });
  const params = buffer(0x40 | 0x08, PARAMS_SIZE);
  const src = buffer(0x80 | 0x08);
  const coeffs = buffer(0x80 | 0x08, 32);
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
  const c = Math.cos(Math.PI / 6);
  const s = Math.sin(Math.PI / 6);
  device.queue.writeBuffer(coeffs, 0, new Float32Array([c, s, 0, -s, c, 0]));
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
 */
export async function runGpuBench(
  createGpu: () => GPU,
  sizes: number[],
  runs: number,
  log: (line: string) => void
): Promise<BenchRow[]> {
  registerGpuBackend();
  const rows: BenchRow[] = [];
  for (const size of sizes) {
    const cpu = await best(
      runs,
      (input: ImageDataAdapter) => distort(input, "SRT", ARGS, OPTIONS),
      () => image(size)
    );

    // First call on a fresh GPU object: device and pipeline are not cached.
    const gpu = createGpu();
    const firstImage = image(size);
    const start = now();
    const first = await distort(firstImage, "SRT", ARGS, {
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
    await getPipeline(device, {
      mapper: affineSnippet,
      virtualPixel: edgeSnippet,
      interpolation: bilinearSnippet,
    });
    const pipelineTime = now() - t;

    const warm = await best(
      runs,
      (input: ImageDataAdapter) =>
        distort(input, "SRT", ARGS, { ...OPTIONS, backend: "gpu", gpu }),
      () => image(size)
    );
    const { kernel, transfer } = await measureDevice(device, size, runs);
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
