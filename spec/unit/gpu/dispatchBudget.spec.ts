import { describe, expect, it } from "vitest";
import {
  DispatchScheduler,
  INITIAL_SAMPLES_PER_MS,
  MAX_DISPATCH_COST,
  MIN_DISPATCH_COST,
  planDispatches,
  TARGET_DISPATCH_MS,
} from "../../../src/gpu/internal";

/**
 * Fake device whose dispatches take `time(cost)` ms (fake clock).
 *
 * @param time
 */
function fakeDevice() {
  let resolveLast: (() => void) | undefined;
  const device = {
    queue: {
      submit() {},
      onSubmittedWorkDone: () =>
        new Promise<void>((resolve) => {
          resolveLast = resolve;
        }),
    },
  };
  return {
    device: device as unknown as GPUDevice,
    finish: () => resolveLast?.(),
  };
}

describe("planDispatches() function", () => {
  it("should group whole rows up to the budget", () => {
    const dispatches = [
      ...planDispatches([10, 10, 10, 30, 5, 5], 64, () => 30, 8),
    ];
    expect(dispatches).toEqual([
      { rows: [0, 3], cols: [0, 64], cost: 30 },
      { rows: [3, 4], cols: [0, 64], cost: 30 },
      { rows: [4, 6], cols: [0, 64], cost: 10 },
    ]);
  });

  it("should split a row costing more than the budget into aligned column ranges", () => {
    const dispatches = [...planDispatches([100], 64, () => 30, 8)];
    expect(dispatches.map((d) => d.cols)).toEqual([
      [0, 16],
      [16, 32],
      [32, 48],
      [48, 64],
    ]);
    expect(dispatches.every((d) => d.rows[0] === 0 && d.rows[1] === 1)).toBe(
      true
    );
    expect(dispatches.reduce((sum, d) => sum + d.cost, 0)).toBe(100);
  });

  it("should read the budget before every dispatch", () => {
    let budget = 10;
    const plan = planDispatches(new Array(8).fill(10), 8, () => budget, 8);
    expect(plan.next().value).toMatchObject({ rows: [0, 1] });
    budget = 40;
    expect(plan.next().value).toMatchObject({ rows: [1, 5] });
  });
});

describe("DispatchScheduler class", () => {
  it("should start from INITIAL_SAMPLES_PER_MS within the bounds", () => {
    const { device } = fakeDevice();
    const scheduler = new DispatchScheduler(device);
    expect(scheduler.budget("main")).toBe(
      Math.min(
        MAX_DISPATCH_COST,
        Math.max(MIN_DISPATCH_COST, INITIAL_SAMPLES_PER_MS * TARGET_DISPATCH_MS)
      )
    );
  });

  it("should use a fixed budget when given", () => {
    const { device } = fakeDevice();
    expect(new DispatchScheduler(device, undefined, 123).budget("heavy")).toBe(
      123
    );
  });

  it("should grow the budget at most 4× per fast dispatch, per kind", async () => {
    const { device, finish } = fakeDevice();
    const scheduler = new DispatchScheduler(device);
    const initial = scheduler.budget("main");
    // Huge cost done at once: measured throughput far above.
    await scheduler.submit(1e12, {} as GPUCommandBuffer, "main");
    const draining = scheduler.drain();
    finish();
    await draining;
    expect(scheduler.budget("main")).toBe(
      Math.min(MAX_DISPATCH_COST, initial * 4)
    );
    expect(scheduler.budget("heavy")).toBe(initial);
  });

  it("should check the abort signal after each submission", async () => {
    const { device, finish } = fakeDevice();
    const controller = new AbortController();
    const scheduler = new DispatchScheduler(device, controller.signal);
    controller.abort(new Error("stop"));
    const submitting = scheduler.submit(1, {} as GPUCommandBuffer, "main");
    finish();
    await expect(submitting).rejects.toThrow("stop");
  });
});

describe("DispatchScheduler class on a lost instance", () => {
  it("should leave no dispatch completion rejecting unhandled when a submission throws", async () => {
    const unhandled: unknown[] = [];
    const onUnhandled = (reason: unknown) => unhandled.push(reason);
    process.on("unhandledRejection", onUnhandled);
    try {
      // Every completion rejects, as Dawn's when its instance is gone.
      const device = {
        queue: {
          submit() {},
          onSubmittedWorkDone: () =>
            Promise.reject(
              new Error("A valid external Instance reference no longer exists.")
            ),
        },
      } as unknown as GPUDevice;
      const scheduler = new DispatchScheduler(device);
      await scheduler.submit(1, {} as GPUCommandBuffer, "main");
      // Waits for the first completion, which rejects: the second one is
      // never awaited.
      await expect(
        scheduler.submit(1, {} as GPUCommandBuffer, "main")
      ).rejects.toThrow("Instance");
      await new Promise((resolve) => setTimeout(resolve, 10));
      expect(unhandled).toEqual([]);
    } finally {
      process.off("unhandledRejection", onUnhandled);
    }
  });
});
