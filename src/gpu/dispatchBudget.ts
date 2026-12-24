import { AbortException } from "../exception";

/**
 * Target time of one dispatch (ms). Dispatches are sized by their
 * estimated cost (in samples: source pixels read, see PIXEL_BASE_COST) to
 * take about this long, far from the device watchdog: about 2 s on Windows
 * (TDR), and browsers may reset a device sooner. A margin of 10 or more
 * absorbs cost estimates that are off and devices whose speed varies (a
 * laptop GPU clocking down).
 * @internal
 */
export const TARGET_DISPATCH_MS = 100;

/**
 * Throughput assumed for a device and dispatch kind not measured yet
 * (samples per ms): half of the slowest adapter measured, SwiftShader in
 * headless Chrome (~200 000-250 000 samples/ms with EWA; lavapipe ~1.5-3
 * million, an RTX 4070 30-60 million). Weak integrated GPUs are faster than
 * SwiftShader, so the first dispatch takes well under TARGET_DISPATCH_MS on
 * them; later dispatches are sized by the measured throughput, growing at
 * most 4× per dispatch.
 * @internal
 */
export const INITIAL_SAMPLES_PER_MS = 100_000;

/**
 * Smallest dispatch cost (samples): smaller dispatches would cost more in
 * submission and synchronisation than they save.
 * @internal
 */
export const MIN_DISPATCH_COST = 1 << 18;

/**
 * Largest dispatch cost (samples), whatever the measured throughput: about
 * 0.4 s on an RTX 4070.
 * @internal
 */
export const MAX_DISPATCH_COST = 2 ** 30;

/**
 * Dispatches shorter than this (ms) don't lower the measured throughput:
 * their time is mostly submission latency.
 */
const MIN_MEASURED_MS = 8;

/**
 * Kind of a dispatch, whose throughput is measured separately: the samples
 * of different passes don't take the same time (a heavy slice's sample
 * costs more than a main pass's, the cost pass's estimate is rough).
 * Undefined: not measured, sized by its own work (row sums, finalizing).
 * @internal
 */
export type DispatchKind = "main" | "cost" | "heavy";

/**
 * Measured throughput (samples per ms) by device and dispatch kind.
 */
const throughputs = new WeakMap<GPUDevice, Map<DispatchKind, number>>();

/**
 * Returns the throughputs of a device.
 *
 * @param device
 */
function deviceThroughputs(device: GPUDevice): Map<DispatchKind, number> {
  let map = throughputs.get(device);
  if (!map) {
    map = new Map();
    throughputs.set(device, map);
  }
  return map;
}

/**
 * Throws the abort reason if given signal is aborted, as
 * ReversePixelMappingProcessor rejects.
 *
 * @internal
 * @param signal
 */
export function throwIfAborted(signal: AbortSignal | undefined): void {
  if (signal && signal.aborted) {
    throw signal.reason instanceof Error
      ? signal.reason
      : new AbortException(String(signal.reason));
  }
}

/**
 * Statistics of a run (bench and tests).
 * @internal
 */
export interface GpuRunStats {
  /**
   * Output tiles computed (after splits).
   */
  tiles: number;

  /**
   * Tiles that uploaded a source region (the source exceeds the buffer
   * limit).
   */
  regions: number;

  /**
   * Dispatches submitted.
   */
  dispatches: number;

  /**
   * Sum of the dispatches' estimated costs (samples).
   */
  cost: number;

  /**
   * Longest dispatch (ms, from submission or the previous dispatch's end to
   * its completion).
   */
  longestDispatchMs: number;

  /**
   * Sum of the dispatches' times (ms).
   */
  dispatchMs: number;

  /**
   * Heavy EWA pixels computed cooperatively, and their slices.
   */
  heavyPixels: number;
  heavySlices: number;
}

/**
 * Returns empty run statistics.
 * @internal
 */
export function createRunStats(): GpuRunStats {
  return {
    tiles: 0,
    regions: 0,
    dispatches: 0,
    cost: 0,
    longestDispatchMs: 0,
    dispatchMs: 0,
    heavyPixels: 0,
    heavySlices: 0,
  };
}

/**
 * Submits dispatches one by one, sized to take about TARGET_DISPATCH_MS by
 * the device's measured throughput, and checks the abort signal between
 * them. One dispatch runs while the next is submitted, so the device
 * doesn't idle; an abort takes effect after at most two dispatches.
 * @internal
 */
export class DispatchScheduler {
  /**
   * Completion of the last submitted dispatch, its cost and submission time.
   */
  private pending?: Dispatch;

  /**
   * Time the device finished the dispatch before the pending one.
   */
  private lastDone = 0;

  /**
   * DispatchScheduler constructor.
   *
   * @param device
   * @param abortSignal
   * @param fixedBudget Dispatch cost to use instead of the measured one
   *   (tests).
   * @param stats Statistics to update.
   */
  constructor(
    private readonly device: GPUDevice,
    private readonly abortSignal?: AbortSignal,
    private readonly fixedBudget?: number,
    private readonly stats: GpuRunStats = createRunStats()
  ) {}

  /**
   * Returns the cost a dispatch of given kind may have.
   *
   * @param kind
   */
  budget(kind: DispatchKind): number {
    if (this.fixedBudget !== undefined) {
      return this.fixedBudget;
    }
    const throughput =
      deviceThroughputs(this.device).get(kind) ?? INITIAL_SAMPLES_PER_MS;
    return Math.min(
      MAX_DISPATCH_COST,
      Math.max(MIN_DISPATCH_COST, throughput * TARGET_DISPATCH_MS)
    );
  }

  /**
   * Submits a command buffer of given estimated cost, after waiting for the
   * dispatch before the last one.
   *
   * @param cost Estimated cost (samples).
   * @param commands
   * @param kind Kind of the dispatch; undefined: not measured.
   */
  async submit(
    cost: number,
    commands: GPUCommandBuffer,
    kind?: DispatchKind
  ): Promise<void> {
    const previous = this.pending;
    const start = performance.now();
    this.device.queue.submit([commands]);
    const done = this.device.queue.onSubmittedWorkDone();
    // Awaited by the next submit() or drain(), which a run that throws (an
    // abort, the previous dispatch failing) doesn't reach: it would reject
    // unhandled on a lost device or instance.
    done.catch(() => undefined);
    this.pending = {
      done,
      cost,
      start,
      kind,
    };
    if (previous) {
      await this.settle(previous);
    }
    throwIfAborted(this.abortSignal);
  }

  /**
   * Waits for every submitted dispatch.
   */
  async drain(): Promise<void> {
    const previous = this.pending;
    this.pending = undefined;
    if (previous) {
      await this.settle(previous);
    }
    throwIfAborted(this.abortSignal);
  }

  /**
   * Waits for a dispatch and updates the device's throughput: up by at most
   * 4× at a time, down to what was measured.
   *
   * @param dispatch
   */
  private async settle(dispatch: Dispatch): Promise<void> {
    await dispatch.done;
    const now = performance.now();
    // The device started it when it was submitted or when the previous one
    // finished, whichever came last.
    const time = now - Math.max(dispatch.start, this.lastDone);
    this.lastDone = now;
    this.stats.dispatches++;
    this.stats.cost += dispatch.cost;
    this.stats.dispatchMs += time;
    this.stats.longestDispatchMs = Math.max(this.stats.longestDispatchMs, time);
    const { kind } = dispatch;
    if (!kind) {
      return;
    }
    const map = deviceThroughputs(this.device);
    const known = map.get(kind) ?? INITIAL_SAMPLES_PER_MS;
    const measured = dispatch.cost / Math.max(time, 1);
    if (measured > known) {
      map.set(kind, Math.min(measured, known * 4));
    } else if (time >= MIN_MEASURED_MS) {
      map.set(kind, measured);
    }
  }
}

/**
 * A submitted dispatch.
 */
interface Dispatch {
  done: Promise<unknown>;
  cost: number;
  start: number;
  kind?: DispatchKind;
}

/**
 * Splits rows of given costs into dispatches of at most the budget each,
 * read again before every dispatch (it follows the measured throughput):
 * runs of whole rows, and a row costing more alone split into column ranges
 * of about equal cost (aligned to `align` columns).
 *
 * @internal
 * @param rowCosts Cost of each row.
 * @param width Columns per row.
 * @param budget Returns the current budget.
 * @param align Column alignment (the workgroup width).
 */
export function* planDispatches(
  rowCosts: ArrayLike<number>,
  width: number,
  budget: () => number,
  align: number
): Generator<{ rows: [number, number]; cols: [number, number]; cost: number }> {
  let y = 0;
  while (y < rowCosts.length) {
    const limit = budget();
    const rowCost = rowCosts[y];
    if (rowCost > limit) {
      // One row in column ranges.
      const parts = Math.min(
        Math.ceil(rowCost / limit),
        Math.ceil(width / align)
      );
      const step = Math.ceil(width / parts / align) * align;
      for (let x = 0; x < width; x += step) {
        const end = Math.min(width, x + step);
        yield {
          rows: [y, y + 1],
          cols: [x, end],
          cost: (rowCost * (end - x)) / width,
        };
      }
      y++;
      continue;
    }
    const start = y;
    let cost = 0;
    while (y < rowCosts.length && cost + rowCosts[y] <= limit) {
      cost += rowCosts[y];
      y++;
    }
    yield { rows: [start, y], cols: [0, width], cost };
  }
}
