import type { GpuFallbackReason } from "../distortion-processing";
import { getDeviceLoss, watchDeviceLoss } from "./acquireDevice";
import { type ImageAdapter, isBulkRgbaAccessor } from "../image-adapter";
import type { VirtualPixelMethod } from "../pixel-accessor";
import type { Color } from "../types";
import {
  encodeParams,
  type LensParamsValues,
  PARAMS_SIZE,
  WORKGROUP_SIZE,
} from "./composeShader";
import {
  createRunStats,
  type DispatchKind,
  DispatchScheduler,
  type GpuRunStats,
  planDispatches,
} from "./dispatchBudget";
import type { GpuPipeline } from "./pipelineCache";
import {
  EWA_ENTRY_POINTS,
  EWA_GROUP_SIZE,
  EWA_SLICE_SAMPLES,
  type MapperProgram,
  PIXEL_BASE_COST,
  type ResamplerProgram,
} from "./snippets";
import {
  copyRegion,
  MAX_TILE_BYTES,
  type OutputGeometry,
  type PixelRect,
  planTiles,
  sourceRegion,
  splitTile,
} from "./tiling";
import { BUFFER_USAGE, MAP_MODE_READ } from "./webgpuConstants";

/**
 * Pixels whose EWA scan reads more samples than this are computed
 * cooperatively, by a workgroup per slice of EWA_SLICE_SAMPLES samples,
 * instead of by one invocation each. It bounds the time of one invocation
 * (about 1 ms on an RTX 4070, which scans ~11 million samples/s per
 * invocation, ten times more on weak GPUs), so a dispatch's time follows its
 * cost, and it keeps the invocations of a workgroup alike (pixels next to a
 * horizon vary a lot; a workgroup takes as long as its slowest pixel).
 * Measured on the 1024² and 2048² horizon cases, 2048-65536: 8192 is the
 * fastest on the RTX 4070 and lavapipe (bench/README.md).
 * @internal
 */
export const HEAVY_PIXEL_COST = 8192;

/**
 * Heavy pixels listed per tile; a tile with more is split.
 * @internal
 */
export const HEAVY_LIST_CAPACITY = 1 << 20;

/**
 * Slices of heavy pixels computed per batch (bounds the partial sums
 * buffer: 32 bytes per slice).
 * @internal
 */
export const MAX_BATCH_SLICES = 1 << 20;

/**
 * Cost of an output pixel with the point resampler, in samples: the mapping
 * and validity (PIXEL_BASE_COST) and up to 16 interpolated pixels.
 * @internal
 */
export const POINT_PIXEL_COST = PIXEL_BASE_COST + 16;

/**
 * Largest work of one mapper call (MapperProgram.pixelCost(), Shepards
 * control points) run on GPU: one invocation loops over them alone, at
 * about 10 million points/s on an RTX 4070 (0.1 s for this many), so a weak
 * integrated GPU stays below a second per pixel.
 * @internal
 */
export const MAX_MAPPER_PIXEL_COST = 1 << 20;

/**
 * Limits of a run. The defaults come from the device and the constants
 * above; tests lower them to exercise tiling and splitting on small images.
 * @internal
 */
export interface GpuRunLimits {
  /**
   * Largest storage buffer (bytes).
   */
  maxBufferBytes: number;

  /**
   * Largest output tile (bytes of RGBA).
   */
  maxTileBytes: number;

  /**
   * Largest workgroup count per dispatch dimension.
   */
  maxWorkgroups: number;

  /**
   * See HEAVY_PIXEL_COST.
   */
  heavyPixelCost: number;

  /**
   * See HEAVY_LIST_CAPACITY.
   */
  heavyListCapacity: number;

  /**
   * See MAX_BATCH_SLICES.
   */
  maxBatchSlices: number;

  /**
   * Cost of every dispatch, instead of the one measured for the device.
   */
  dispatchCost?: number;
}

/**
 * Returns the limits of a run on given device, with given overrides.
 *
 * @internal
 * @param device
 * @param overrides
 */
export function getRunLimits(
  device: GPUDevice,
  overrides: Partial<GpuRunLimits> = {}
): GpuRunLimits {
  const { limits } = device;
  return {
    maxBufferBytes: Math.min(
      limits.maxStorageBufferBindingSize,
      limits.maxBufferSize
    ),
    maxTileBytes: MAX_TILE_BYTES,
    maxWorkgroups: limits.maxComputeWorkgroupsPerDimension,
    heavyPixelCost: HEAVY_PIXEL_COST,
    heavyListCapacity: HEAVY_LIST_CAPACITY,
    maxBatchSlices: MAX_BATCH_SLICES,
    ...overrides,
  };
}

/**
 * A run failed on the device: lost, out of memory, or a validation or
 * internal error.
 * @internal
 */
export class GpuRunError extends Error {
  /**
   * GpuRunError constructor.
   *
   * @param reason
   * @param message
   */
  constructor(
    readonly reason: "device-lost" | "out-of-memory" | "gpu-error",
    message: string
  ) {
    super(message);
    this.name = "GpuRunError";
  }
}

/**
 * Returns the image as straight RGBA bytes: its own array for bulk RGBA
 * accessors, otherwise read pixel by pixel.
 *
 * @internal
 * @param image
 */
export function readRgba(
  image: ImageAdapter<unknown>
): Uint8Array | Uint8ClampedArray {
  if (isBulkRgbaAccessor(image)) {
    return image.readRgba();
  }
  const { width, height } = image;
  const rgba = new Uint8ClampedArray(width * height * 4);
  for (let y = 0, offset = 0; y < height; y++) {
    for (let x = 0; x < width; x++, offset += 4) {
      const color = image.getPixelColor(x, y);
      rgba[offset] = color[0];
      rgba[offset + 1] = color[1];
      rgba[offset + 2] = color[2];
      rgba[offset + 3] = color[3];
    }
  }
  return rgba;
}

/**
 * Everything a run needs.
 * @internal
 */
export interface GpuRunInput {
  device: GPUDevice;
  pipeline: GpuPipeline;
  mapper: MapperProgram;
  resampler: ResamplerProgram;
  coefficients: Float32Array;
  resamplerData: Float32Array;
  source: ImageAdapter<unknown>;
  geometry: OutputGeometry;
  virtualPixelMethod: VirtualPixelMethod;
  /**
   * Quantum units.
   */
  matte: Color;
  scaling: number;
  seed: number;
  limits: GpuRunLimits;
  abortSignal?: AbortSignal;
  /**
   * Statistics to update (bench and tests).
   */
  stats?: GpuRunStats;
}

/**
 * Empty footprint box (min > max), as the footprint pass starts.
 */
const EMPTY_BOX = new Int32Array([
  0x7fffffff, 0x7fffffff, -0x80000000, -0x80000000,
]);

/**
 * Buffer bindings of a bind group, by binding number.
 */
type Bindings = Record<number, GPUBuffer>;

/**
 * One distortion on one device: splits the output into tiles (bounded
 * read-back) and, when the source exceeds the buffer limit, uploads per tile
 * the source region it reads (found by the footprint pass). Each pass is
 * split into dispatches of about TARGET_DISPATCH_MS by its estimated cost
 * (DispatchScheduler); EWA pixels scanning more than HEAVY_PIXEL_COST
 * samples are computed cooperatively. Gives the whole result at once, or
 * nothing: GPU errors and device loss throw GpuRunError.
 * @internal
 */
export class GpuRun {
  /**
   * Buffers created, destroyed when the run ends.
   */
  private readonly buffers: GPUBuffer[] = [];

  /**
   * Errors of the error scopes around the WebGPU calls.
   */
  private readonly errors: Promise<GPUError | null>[] = [];

  /**
   * Dispatch sizing and abort checks.
   */
  private readonly scheduler: DispatchScheduler;

  /**
   * Statistics.
   */
  private readonly stats: GpuRunStats;

  /**
   * Shared buffers.
   */
  private params!: GPUBuffer;
  private coefficients!: GPUBuffer;
  private resamplerData!: GPUBuffer;
  private dst!: GPUBuffer;
  private staging!: GPUBuffer;
  private rows?: GPUBuffer;
  private heavy?: GPUBuffer;
  private work?: GPUBuffer;
  private partial?: GPUBuffer;

  /**
   * Work of one mapper call (samples).
   */
  private readonly mapperCost: number;

  /**
   * GpuRun constructor.
   *
   * @param input
   */
  constructor(private readonly input: GpuRunInput) {
    this.stats = input.stats ?? createRunStats();
    this.scheduler = new DispatchScheduler(
      input.device,
      input.abortSignal,
      input.limits.dispatchCost,
      this.stats
    );
    this.mapperCost = input.mapper.pixelCost?.(input.coefficients) ?? 0;
    // Once per device: a listener per run would keep the run until the
    // device is lost.
    watchDeviceLoss(input.device);
  }

  /**
   * Runs the distortion and calls `consume` once with the whole result
   * (target-sized straight RGBA, valid only during the call), or resolves
   * with the reason it can't run on the device. Throws GpuRunError when the
   * device fails, and the abort reason when aborted.
   *
   * @param consume
   */
  async run(
    consume: (rgba: Uint8Array) => void
  ): Promise<GpuFallbackReason | undefined> {
    try {
      return await this.runTiles(consume);
    } catch (e) {
      if (e instanceof GpuRunError || this.input.abortSignal?.aborted) {
        throw e;
      }
      // WebGPU rejects (mapAsync) or throws on a lost device and on some
      // errors; the error scopes tell which.
      await this.checkErrors();
      if (!isWebGpuFailure(e)) {
        throw e;
      }
      throw new GpuRunError("gpu-error", String(e));
    } finally {
      this.buffers.forEach((buffer) => buffer.destroy());
    }
  }

  /**
   * Runs every tile.
   *
   * @param consume
   */
  private async runTiles(
    consume: (rgba: Uint8Array) => void
  ): Promise<GpuFallbackReason | undefined> {
    const { input } = this;
    const { geometry, limits, source } = input;
    const tileBytes = Math.min(limits.maxTileBytes, limits.maxBufferBytes);
    const tiles = planTiles(
      geometry.width,
      geometry.height,
      tileBytes,
      limits.maxWorkgroups * WORKGROUP_SIZE
    );
    const largestTile = tiles[0].width * tiles[0].height * 4;
    const sourceRgba = readRgba(source);
    const sourceFits = sourceRgba.byteLength <= limits.maxBufferBytes;

    this.guard(() => {
      this.params = this.createBuffer(
        PARAMS_SIZE,
        BUFFER_USAGE.UNIFORM | BUFFER_USAGE.COPY_DST
      );
      this.coefficients = this.createBuffer(
        Math.max(4, input.coefficients.byteLength),
        BUFFER_USAGE.STORAGE | BUFFER_USAGE.COPY_DST
      );
      this.resamplerData = this.createBuffer(
        input.resamplerData.byteLength,
        BUFFER_USAGE.STORAGE | BUFFER_USAGE.COPY_DST
      );
      this.dst = this.createBuffer(
        largestTile,
        BUFFER_USAGE.STORAGE | BUFFER_USAGE.COPY_SRC
      );
      this.staging = this.createBuffer(
        largestTile,
        BUFFER_USAGE.MAP_READ | BUFFER_USAGE.COPY_DST
      );
      const { queue } = input.device;
      if (input.coefficients.length) {
        queue.writeBuffer(this.coefficients, 0, input.coefficients);
      }
      queue.writeBuffer(this.resamplerData, 0, input.resamplerData);
    });
    const fullSource = sourceFits ? this.upload(sourceRgba) : undefined;

    let result: Uint8Array | undefined;
    // Tiles left, last first (split tiles are pushed back).
    const stack = tiles.reverse();
    let tile: PixelRect | undefined;
    while ((tile = stack.pop())) {
      let src = fullSource;
      let region: PixelRect | undefined;
      if (!src) {
        const found = await this.findRegion(tile);
        if (found === "split") {
          const halves = splitTile(tile);
          if (!halves) {
            return "image-too-large";
          }
          stack.push(halves[1], halves[0]);
          continue;
        }
        region = found ?? { x: 0, y: 0, width: 1, height: 1 };
        this.stats.regions++;
        src = this.upload(copyRegion(sourceRgba, source.width, region));
      }
      const outcome = await this.renderTile(tile, src, region);
      if (src !== fullSource) {
        src.destroy();
      }
      if (outcome === "split") {
        const halves = splitTile(tile);
        if (!halves) {
          return "ewa-too-heavy";
        }
        stack.push(halves[1], halves[0]);
        continue;
      }
      if (outcome) {
        return outcome;
      }
      const done = tile;
      this.stats.tiles++;
      // The whole output in one tile: given as read back, no copy.
      const whole =
        done.width === geometry.width && done.height === geometry.height;
      await this.readBack(done, async (rgba) => {
        if (whole) {
          await this.checkErrors();
          consume(rgba);
          return;
        }
        result ??= new Uint8Array(geometry.width * geometry.height * 4);
        const rowBytes = done.width * 4;
        for (let y = 0; y < done.height; y++) {
          result.set(
            rgba.subarray(y * rowBytes, (y + 1) * rowBytes),
            ((done.y + y) * geometry.width + done.x) * 4
          );
        }
      });
    }
    if (result) {
      await this.checkErrors();
      consume(result);
    }
    return undefined;
  }

  /**
   * Returns the source region given tile reads, undefined if it reads none,
   * or "split" if the region exceeds the buffer limit.
   *
   * @param tile
   */
  private async findRegion(
    tile: PixelRect
  ): Promise<PixelRect | undefined | "split"> {
    const { input } = this;
    const footprint = await input.pipeline.entryPoint("lens_footprint");
    const box = this.guard(() => {
      const buffer = this.createBuffer(
        16,
        BUFFER_USAGE.STORAGE | BUFFER_USAGE.COPY_DST | BUFFER_USAGE.COPY_SRC
      );
      input.device.queue.writeBuffer(buffer, 0, EMPTY_BOX);
      return buffer;
    });
    const bindGroup = this.bind(footprint, {
      0: this.params,
      2: this.coefficients,
      4: this.resamplerData,
      9: box,
    });
    await this.runPass(
      footprint,
      bindGroup,
      this.tileParams(tile),
      new Array<number>(tile.height).fill(
        tile.width * (PIXEL_BASE_COST + this.mapperCost)
      ),
      tile.width,
      "cost"
    );
    const bounds = new Int32Array(await this.read(box, 16));
    const region = sourceRegion(
      bounds,
      input.source.width,
      input.source.height,
      input.virtualPixelMethod
    );
    if (
      region &&
      region.width * region.height * 4 > input.limits.maxBufferBytes
    ) {
      return "split";
    }
    return region;
  }

  /**
   * Computes a tile into the destination buffer. Returns "split" when it
   * has more heavy pixels than the list holds.
   *
   * @param tile
   * @param src Source buffer: the whole source, or the region.
   * @param region The region, if not the whole source.
   */
  private async renderTile(
    tile: PixelRect,
    src: GPUBuffer,
    region: PixelRect | undefined
  ): Promise<GpuFallbackReason | "split" | undefined> {
    const { input } = this;
    const { pipeline, limits } = input;
    const base = this.tileParams(tile, region);
    const uniform = input.resampler.uniformPixelCost?.(input.resamplerData);
    let rowCosts: number[];
    let heavyCount = 0;
    if (
      pipeline.cost &&
      (uniform === undefined || uniform > limits.heavyPixelCost)
    ) {
      const estimate = await this.estimateCost(tile, base);
      if (typeof estimate === "string") {
        return estimate;
      }
      ({ rowCosts, heavyCount } = estimate);
      base.heavyThreshold = limits.heavyPixelCost;
    } else {
      const pixelCost = (uniform ?? POINT_PIXEL_COST) + this.mapperCost;
      rowCosts = new Array<number>(tile.height).fill(tile.width * pixelCost);
    }

    const bindGroup = this.guard(() =>
      this.input.device.createBindGroup({
        layout: pipeline.layout,
        entries: [
          this.params,
          src,
          this.coefficients,
          this.dst,
          this.resamplerData,
        ].map((buffer, binding) => ({ binding, resource: { buffer } })),
      })
    );
    await this.runPass(
      pipeline.pipeline,
      bindGroup,
      base,
      rowCosts,
      tile.width,
      "main"
    );
    if (heavyCount) {
      await this.renderHeavy(base, src, heavyCount);
    }
    return undefined;
  }

  /**
   * EWA cost pass over a tile: the cost of every pixel into the
   * destination, the heavy pixels listed, the cost of each row's light
   * pixels read back.
   *
   * @param tile
   * @param base Params of the tile.
   */
  private async estimateCost(
    tile: PixelRect,
    base: LensParamsValues
  ): Promise<
    { rowCosts: number[]; heavyCount: number } | GpuFallbackReason | "split"
  > {
    const { input } = this;
    const { limits } = input;
    const cost = input.pipeline.cost as NonNullable<GpuPipeline["cost"]>;
    const capacity = Math.min(
      limits.heavyListCapacity,
      tile.width * tile.height
    );
    this.guard(() => {
      if (!this.rows || this.rows.size < tile.height * 8) {
        this.rows = this.createBuffer(
          tile.height * 8,
          BUFFER_USAGE.STORAGE | BUFFER_USAGE.COPY_SRC
        );
      }
      const heavyBytes = (2 * capacity + 1) * 4;
      if (!this.heavy || this.heavy.size < heavyBytes) {
        this.heavy = this.createBuffer(
          heavyBytes,
          BUFFER_USAGE.STORAGE | BUFFER_USAGE.COPY_DST | BUFFER_USAGE.COPY_SRC
        );
      }
      input.device.queue.writeBuffer(this.heavy, 0, new Uint32Array(1));
    });
    const params = {
      ...base,
      heavyThreshold: limits.heavyPixelCost,
    };
    const heavy = this.heavy as GPUBuffer;
    const rows = this.rows as GPUBuffer;
    await this.runPass(
      cost.pixels,
      this.bind(cost.pixels, {
        0: this.params,
        2: this.coefficients,
        3: this.dst,
        4: this.resamplerData,
        6: heavy,
      }),
      params,
      new Array<number>(tile.height).fill(
        tile.width * (PIXEL_BASE_COST + this.mapperCost)
      ),
      tile.width,
      "cost"
    );
    await this.dispatch(
      cost.rows,
      this.bind(cost.rows, { 0: this.params, 3: this.dst, 5: rows }),
      params,
      [Math.ceil(tile.height / 64), 1],
      tile.width * tile.height
    );
    const [rowData, count] = await Promise.all([
      this.read(rows, tile.height * 8),
      this.read(heavy, 4),
    ]);
    const perRow = new Float32Array(rowData);
    const heavyCount = new Uint32Array(count)[0];
    const rowCosts = new Array<number>(tile.height);
    for (let y = 0; y < tile.height; y++) {
      // Light pixels' scans, plus the mapping of every pixel.
      rowCosts[y] = perRow[y * 2] + tile.width * this.mapperCost;
      if (perRow[y * 2 + 1] >= 2 ** 31) {
        return "ewa-too-heavy";
      }
    }
    if (heavyCount > capacity) {
      return "split";
    }
    return { rowCosts, heavyCount };
  }

  /**
   * Computes the heavy pixels of a tile cooperatively: per batch of
   * entries, their slices, then their colors.
   *
   * @param base Params of the tile.
   * @param src
   * @param count Heavy pixels listed.
   */
  private async renderHeavy(
    base: LensParamsValues,
    src: GPUBuffer,
    count: number
  ): Promise<void> {
    const { input } = this;
    const { limits, pipeline } = input;
    const heavy = this.heavy as GPUBuffer;
    const list = new Uint32Array(await this.read(heavy, count * 8, 4));
    this.stats.heavyPixels += count;
    const [slices, finalize] = await Promise.all([
      pipeline.entryPoint(EWA_ENTRY_POINTS.slices),
      pipeline.entryPoint(EWA_ENTRY_POINTS.finalize),
    ]);
    const slicesOf = (entry: number) =>
      Math.max(1, Math.ceil(list[entry * 2 + 1] / EWA_SLICE_SAMPLES));
    // Cost of a slice: its samples, plus every invocation's mapping and
    // ellipse.
    const sliceCost =
      EWA_SLICE_SAMPLES + EWA_GROUP_SIZE * (PIXEL_BASE_COST + this.mapperCost);
    for (let first = 0; first < count;) {
      // Batch: entries [first, end) with at most maxBatchSlices slices.
      let end = first;
      let total = 0;
      while (
        end < count &&
        (end === first || total + slicesOf(end) <= limits.maxBatchSlices)
      ) {
        total += slicesOf(end);
        end++;
      }
      const entries = end - first;
      this.stats.heavySlices += total;
      const work = new Uint32Array(entries + 1 + total);
      for (let e = 0, slice = 0; e < entries; e++) {
        work[e] = slice;
        const n = slicesOf(first + e);
        for (let k = 0; k < n; k++) {
          work[entries + 1 + slice + k] = e;
        }
        slice += n;
        work[e + 1] = slice;
      }
      this.guard(() => {
        if (!this.work || this.work.size < work.byteLength) {
          this.work = this.createBuffer(
            work.byteLength,
            BUFFER_USAGE.STORAGE | BUFFER_USAGE.COPY_DST
          );
        }
        if (!this.partial || this.partial.size < total * 32) {
          this.partial = this.createBuffer(total * 32, BUFFER_USAGE.STORAGE);
        }
        input.device.queue.writeBuffer(this.work, 0, work);
      });
      const work_ = this.work as GPUBuffer;
      const partial = this.partial as GPUBuffer;
      const params = { ...base, heavyCount: entries, heavyBase: first };
      const slicesBind = this.bind(slices, {
        0: this.params,
        1: src,
        2: this.coefficients,
        4: this.resamplerData,
        6: heavy,
        7: work_,
        8: partial,
      });
      for (let start = 0; start < total;) {
        const n = Math.min(
          total - start,
          limits.maxWorkgroups,
          Math.max(1, Math.floor(this.scheduler.budget("heavy") / sliceCost))
        );
        await this.dispatch(
          slices,
          slicesBind,
          { ...params, heavyStart: start },
          [n, 1],
          n * sliceCost,
          "heavy"
        );
        start += n;
      }
      const finalizeBind = this.bind(finalize, {
        0: this.params,
        1: src,
        2: this.coefficients,
        3: this.dst,
        4: this.resamplerData,
        6: heavy,
        7: work_,
        8: partial,
      });
      const perFinalize = limits.maxWorkgroups * 64;
      for (let start = 0; start < entries; start += perFinalize) {
        const n = Math.min(perFinalize, entries - start);
        await this.dispatch(
          finalize,
          finalizeBind,
          { ...params, heavyStart: start },
          [Math.ceil(n / 64), 1],
          n * (PIXEL_BASE_COST + this.mapperCost)
        );
      }
      first = end;
    }
  }

  /**
   * Runs a per-pixel pass over the rows of a tile in dispatches of at most
   * the scheduler's budget.
   *
   * @param pipeline
   * @param bindGroup
   * @param params Params of the tile.
   * @param rowCosts Estimated cost of every row.
   * @param width Tile width.
   * @param kind
   */
  private async runPass(
    pipeline: GPUComputePipeline,
    bindGroup: GPUBindGroup,
    params: LensParamsValues,
    rowCosts: number[],
    width: number,
    kind: DispatchKind
  ): Promise<void> {
    for (const { rows, cols, cost } of planDispatches(
      rowCosts,
      width,
      () => this.scheduler.budget(kind),
      WORKGROUP_SIZE
    )) {
      await this.dispatch(
        pipeline,
        bindGroup,
        { ...params, rows, cols },
        [
          Math.ceil((cols[1] - cols[0]) / WORKGROUP_SIZE),
          Math.ceil((rows[1] - rows[0]) / WORKGROUP_SIZE),
        ],
        cost,
        kind
      );
    }
  }

  /**
   * Submits one dispatch with its params.
   *
   * @param pipeline
   * @param bindGroup
   * @param params
   * @param groups Workgroups (x, y).
   * @param cost Estimated cost.
   * @param kind Kind; undefined: not measured.
   */
  private async dispatch(
    pipeline: GPUComputePipeline,
    bindGroup: GPUBindGroup,
    params: LensParamsValues,
    groups: [number, number],
    cost: number,
    kind?: DispatchKind
  ): Promise<void> {
    const { device } = this.input;
    const commands = this.guard(() => {
      device.queue.writeBuffer(this.params, 0, encodeParams(params));
      const encoder = device.createCommandEncoder();
      const pass = encoder.beginComputePass();
      pass.setPipeline(pipeline);
      pass.setBindGroup(0, bindGroup);
      pass.dispatchWorkgroups(groups[0], groups[1]);
      pass.end();
      return encoder.finish();
    });
    await this.scheduler.submit(cost, commands, kind);
    this.checkLost();
  }

  /**
   * Params of a tile, no dispatch rows or heavy pixels yet.
   *
   * @param tile
   * @param region Source region, if not the whole source.
   */
  private tileParams(tile: PixelRect, region?: PixelRect): LensParamsValues {
    const { input } = this;
    const { source, geometry } = input;
    const sourceViewport = source.getViewport();
    return {
      // Quantum units, as the shader computes (8-bit images only).
      matte: input.matte,
      background: source.getBackgroundColor(),
      outOrigin: geometry.origin,
      srcOffset: [sourceViewport.x1, sourceViewport.y1],
      outSize: [geometry.width, geometry.height],
      srcSize: [source.width, source.height],
      scaling: input.scaling,
      seed: input.seed,
      tile: { origin: [tile.x, tile.y], size: [tile.width, tile.height] },
      ...(region
        ? {
            region: {
              origin: [region.x, region.y],
              size: [region.width, region.height],
            },
          }
        : {}),
    };
  }

  /**
   * Reads a tile back from the destination buffer and gives it to
   * `consume` while mapped (tile-sized straight RGBA).
   *
   * @param tile
   * @param consume
   */
  private async readBack(
    tile: PixelRect,
    consume: (rgba: Uint8Array) => Promise<void>
  ): Promise<void> {
    const size = tile.width * tile.height * 4;
    await this.scheduler.drain();
    this.guard(() => {
      const encoder = this.input.device.createCommandEncoder();
      encoder.copyBufferToBuffer(this.dst, 0, this.staging, 0, size);
      this.input.device.queue.submit([encoder.finish()]);
    });
    await this.staging.mapAsync(MAP_MODE_READ, 0, size);
    this.checkLost();
    try {
      await consume(new Uint8Array(this.staging.getMappedRange(0, size)));
    } finally {
      this.staging.unmap();
    }
  }

  /**
   * Reads bytes of a buffer through a new staging buffer, after the
   * dispatches submitted so far.
   *
   * @param buffer
   * @param size
   * @param offset
   */
  private async read(
    buffer: GPUBuffer,
    size: number,
    offset = 0
  ): Promise<ArrayBuffer> {
    const { device } = this.input;
    await this.scheduler.drain();
    const staging = this.guard(() => {
      const read = this.createBuffer(
        size,
        BUFFER_USAGE.MAP_READ | BUFFER_USAGE.COPY_DST
      );
      const encoder = device.createCommandEncoder();
      encoder.copyBufferToBuffer(buffer, offset, read, 0, size);
      device.queue.submit([encoder.finish()]);
      return read;
    });
    await staging.mapAsync(MAP_MODE_READ);
    this.checkLost();
    const data = staging.getMappedRange().slice(0);
    staging.destroy();
    return data;
  }

  /**
   * Creates a storage buffer holding given bytes.
   *
   * @param bytes
   */
  private upload(bytes: Uint8Array | Uint8ClampedArray): GPUBuffer {
    return this.guard(() => {
      const buffer = this.createBuffer(
        Math.max(4, bytes.byteLength),
        BUFFER_USAGE.STORAGE | BUFFER_USAGE.COPY_DST
      );
      this.input.device.queue.writeBuffer(buffer, 0, bytes);
      return buffer;
    });
  }

  /**
   * Creates a bind group of a pipeline with an automatic layout.
   *
   * @param pipeline
   * @param bindings
   */
  private bind(pipeline: GPUComputePipeline, bindings: Bindings): GPUBindGroup {
    return this.guard(() =>
      this.input.device.createBindGroup({
        layout: pipeline.getBindGroupLayout(0),
        entries: Object.keys(bindings).map((key) => ({
          binding: Number(key),
          resource: { buffer: bindings[Number(key)] },
        })),
      })
    );
  }

  /**
   * Creates a buffer destroyed when the run ends (call within guard()).
   *
   * @param size
   * @param usage
   */
  private createBuffer(size: number, usage: number): GPUBuffer {
    const buffer = this.input.device.createBuffer({ size, usage });
    this.buffers.push(buffer);
    return buffer;
  }

  /**
   * Calls `fn`, catching the out-of-memory and validation errors of the
   * WebGPU calls it makes (synchronously, so that concurrent runs on the
   * device don't catch each other's errors).
   *
   * @param fn
   */
  private guard<T>(fn: () => T): T {
    const { device } = this.input;
    device.pushErrorScope("out-of-memory");
    device.pushErrorScope("validation");
    try {
      return fn();
    } finally {
      const validation = device.popErrorScope();
      const memory = device.popErrorScope();
      // Awaited by checkErrors(), which a run that ends early (a fallback
      // reason, an abort, a device loss) doesn't reach: they would reject
      // unhandled on a lost device or instance.
      validation.catch(ignore);
      memory.catch(ignore);
      this.errors.push(memory, validation);
    }
  }

  /**
   * Throws GpuRunError if the device is lost.
   */
  private checkLost(): void {
    const lost = getDeviceLoss(this.input.device);
    if (lost) {
      throw new GpuRunError(
        "device-lost",
        `WebGPU device lost (${lost.reason}): ${lost.message}`
      );
    }
  }

  /**
   * Throws GpuRunError for the first error caught so far: device loss, then
   * out of memory, then validation errors.
   */
  private async checkErrors(): Promise<void> {
    const errors = await Promise.all(
      this.errors.map((error) => error.catch((e: unknown) => e))
    );
    this.checkLost();
    let validation: unknown;
    for (const error of errors) {
      if (!error) {
        continue;
      }
      if (isOutOfMemoryError(error)) {
        throw new GpuRunError(
          "out-of-memory",
          `WebGPU out of memory: ${(error as GPUError).message}`
        );
      }
      validation ??= error;
    }
    if (validation) {
      throw new GpuRunError(
        "gpu-error",
        `WebGPU error: ${(validation as Error).message ?? String(validation)}`
      );
    }
  }
}

/**
 * Rejection handler that ignores the rejection (the promise is awaited, if
 * at all, elsewhere).
 */
function ignore(): void {}

/**
 * Checks if an error is a GPUOutOfMemoryError (by name: in Node.js the
 * class isn't a global).
 *
 * @param error
 */
function isOutOfMemoryError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    (error.constructor?.name === "GPUOutOfMemoryError" ||
      (typeof GPUOutOfMemoryError !== "undefined" &&
        error instanceof GPUOutOfMemoryError))
  );
}

/**
 * Checks if an exception comes from WebGPU (a rejected mapAsync or a
 * failed call), rather than from Lens code.
 *
 * @param e
 */
function isWebGpuFailure(e: unknown): boolean {
  return (
    e instanceof Error &&
    (e.name === "OperationError" ||
      e.name === "AbortError" ||
      e.name.startsWith("GPU") ||
      /webgpu|device|buffer/i.test(e.message))
  );
}
