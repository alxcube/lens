import { describe, expect, it } from "vitest";
import {
  AbortException,
  Affine,
  distort,
  ImageDataAdapter,
  type ImageDataLike,
} from "../../src";
import { registerGpuBackend } from "../../src/gpu/internal";
import { createGpuTestImage } from "./gpuCpuComparison";
import { wrapDevice } from "./gpuDeviceProxy";

/**
 * Runs per spec of the run count.
 */
const RUNS = 50;

/**
 * A Dawn or browser device of its own, from the GPU object.
 *
 * @param gpu
 */
async function requestDevice(gpu: GPU): Promise<GPUDevice> {
  const adapter = await gpu.requestAdapter();
  return adapter!.requestDevice();
}

/**
 * Returns `device` with its `lost` promise replaced by one counting its
 * listeners.
 *
 * @param device
 */
function countLostListeners(
  device: GPUDevice
): GPUDevice & { lostListeners: number } {
  const state = { lostListeners: 0 };
  const lost = {
    then(
      onFulfilled?: (info: GPUDeviceLostInfo) => unknown,
      onRejected?: (e: unknown) => unknown
    ) {
      state.lostListeners++;
      return device.lost.then(onFulfilled, onRejected);
    },
  };
  return new Proxy(device, {
    get(target, key) {
      if (key === "lost") {
        return lost;
      }
      if (key === "lostListeners") {
        return state.lostListeners;
      }
      const value = Reflect.get(target, key, target) as unknown;
      return typeof value === "function"
        ? (value as (...args: unknown[]) => unknown).bind(target)
        : value;
    },
  }) as GPUDevice & { lostListeners: number };
}

/**
 * Collects the unhandled promise rejections until stopped (Node.js and
 * browsers).
 */
function collectUnhandledRejections(): { reasons: unknown[]; stop(): void } {
  const reasons: unknown[] = [];
  if (typeof process !== "undefined" && typeof process.on === "function") {
    const listener = (reason: unknown) => reasons.push(reason);
    process.on("unhandledRejection", listener);
    return { reasons, stop: () => process.off("unhandledRejection", listener) };
  }
  const listener = (event: PromiseRejectionEvent) => {
    reasons.push(event.reason);
    event.preventDefault();
  };
  window.addEventListener("unhandledrejection", listener);
  return {
    reasons,
    stop: () => window.removeEventListener("unhandledrejection", listener),
  };
}

/**
 * Distorts a 32 × 24 source on GPU with given options.
 *
 * @param device
 * @param abortSignal
 */
function run(device: GPUDevice, abortSignal?: AbortSignal) {
  return distort<ImageDataLike>(
    new ImageDataAdapter(createGpuTestImage(32, 24)),
    new Affine([1.1, 0.1, 3, -0.1, 1.1, 5]),
    { backend: "gpu", gpu: device, abortSignal }
  );
}

/**
 * Defines the specs of what GPU runs leave behind: nothing that grows with
 * the run count on a long-lived device or abort signal, and no promise
 * rejecting unhandled.
 *
 * @param environment Name for the describe block.
 * @param gpu
 */
export function describeGpuRunLifetime(
  environment: string,
  gpu: { gpu: GPU; adapter: string } | { skipReason: string }
): void {
  describe.skipIf("skipReason" in gpu)(
    `GPU run lifetime (${environment})`,
    () => {
      registerGpuBackend();
      const gpuObject = "gpu" in gpu ? gpu.gpu : (undefined as unknown as GPU);

      it(`should listen to device.lost and the abort signal no more after ${RUNS} runs than after one`, async () => {
        const real = await requestDevice(gpuObject);
        const device = countLostListeners(real);
        const signal = new AbortController().signal;
        let abortListeners = 0;
        const add = signal.addEventListener.bind(signal);
        const remove = signal.removeEventListener.bind(signal);
        signal.addEventListener = (...args: Parameters<typeof add>) => {
          abortListeners++;
          add(...args);
        };
        signal.removeEventListener = (...args: Parameters<typeof remove>) => {
          abortListeners--;
          remove(...args);
        };
        const first = await run(device, signal);
        expect(first.backend).toBe("gpu");
        const afterOne = {
          lost: device.lostListeners,
          abort: abortListeners,
        };
        for (let i = 1; i < RUNS; i++) {
          expect((await run(device, signal)).backend).toBe("gpu");
        }
        expect(device.lostListeners).toBe(afterOne.lost);
        expect(device.lostListeners).toBeLessThanOrEqual(1);
        expect(abortListeners).toBe(afterOne.abort);
        expect(abortListeners).toBe(0);
        real.destroy();
      });

      it("should leave no error scope rejecting unhandled when a run is aborted", async () => {
        const controller = new AbortController();
        // Error scopes reject, as on a lost instance.
        const device = wrapDevice(await requestDevice(gpuObject), {
          onSubmit: () => controller.abort(new AbortException("stop")),
          popErrorScope: (_device, error) => {
            error.catch(() => undefined);
            return Promise.reject(
              new Error("A valid external Instance reference no longer exists.")
            );
          },
        });
        const unhandled = collectUnhandledRejections();
        try {
          await expect(run(device, controller.signal)).rejects.toThrow("stop");
          await new Promise((resolve) => setTimeout(resolve, 50));
          expect(unhandled.reasons).toEqual([]);
        } finally {
          unhandled.stop();
          device.destroy();
        }
      });
    }
  );
}
