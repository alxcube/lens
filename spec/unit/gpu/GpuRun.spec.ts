import { describe, expect, it } from "vitest";
import { ImageDataAdapter, VirtualPixelMethod } from "../../../src";
import {
  getDeviceLoss,
  getRunLimits,
  GpuRun,
  type GpuRunInput,
  type GpuPipeline,
  pointResamplerProgram,
  watchDeviceLoss,
} from "../../../src/gpu/internal";

/**
 * Fake GPUDevice whose buffers can't be created (every run fails with a
 * WebGPU error at once), counting the listeners of its `lost` promise.
 */
function fakeDevice() {
  let lose!: (info: GPUDeviceLostInfo) => void;
  const lost = new Promise<GPUDeviceLostInfo>((resolve) => (lose = resolve));
  const state = { lostListeners: 0 };
  const device = {
    limits: {
      maxStorageBufferBindingSize: 1 << 20,
      maxBufferSize: 1 << 20,
      maxComputeWorkgroupsPerDimension: 65535,
    },
    lost: {
      then(
        onFulfilled: (info: GPUDeviceLostInfo) => unknown,
        onRejected?: (e: unknown) => unknown
      ) {
        state.lostListeners++;
        return lost.then(onFulfilled, onRejected);
      },
    },
    pushErrorScope() {},
    popErrorScope: () => Promise.resolve(null),
    createBuffer() {
      throw new Error("buffer creation failed");
    },
    queue: {},
  } as unknown as GPUDevice;
  return { device, state, lose };
}

/**
 * Input of a run on given device: a 4 × 4 output of a 2 × 2 source.
 *
 * @param device
 */
function runInput(device: GPUDevice): GpuRunInput {
  return {
    device,
    pipeline: {} as GpuPipeline,
    mapper: { key: "fake", code: "", coefficients: () => [] },
    resampler: pointResamplerProgram,
    coefficients: new Float32Array(0),
    resamplerData: new Float32Array(4),
    source: new ImageDataAdapter({
      width: 2,
      height: 2,
      data: new Uint8ClampedArray(16),
    }),
    geometry: { origin: [0, 0], width: 4, height: 4 },
    virtualPixelMethod: VirtualPixelMethod.EDGE,
    matte: [0, 0, 0, 0],
    scaling: 1,
    seed: 0,
    limits: getRunLimits(device),
  };
}

describe("GpuRun class", () => {
  it("should listen to device.lost once per device, however many runs it has", async () => {
    const { device, state } = fakeDevice();
    for (let i = 0; i < 50; i++) {
      await expect(new GpuRun(runInput(device)).run(() => {})).rejects.toThrow(
        "buffer creation failed"
      );
    }
    expect(state.lostListeners).toBe(1);
  });

  it('should fail with "device-lost" once the device is lost', async () => {
    const { device, lose } = fakeDevice();
    await expect(
      new GpuRun(runInput(device)).run(() => {})
    ).rejects.toMatchObject({ reason: "gpu-error" });
    lose({ reason: "unknown", message: "gone" } as GPUDeviceLostInfo);
    await Promise.resolve();
    await expect(
      new GpuRun(runInput(device)).run(() => {})
    ).rejects.toMatchObject({ reason: "device-lost" });
  });
});

describe("watchDeviceLoss() and getDeviceLoss() functions", () => {
  it("should listen once per device and give the loss information", async () => {
    const { device, state, lose } = fakeDevice();
    for (let i = 0; i < 10; i++) {
      watchDeviceLoss(device);
    }
    expect(state.lostListeners).toBe(1);
    expect(getDeviceLoss(device)).toBeUndefined();
    const info = { reason: "destroyed", message: "gone" } as GPUDeviceLostInfo;
    lose(info);
    await Promise.resolve();
    await Promise.resolve();
    expect(getDeviceLoss(device)).toBe(info);
  });
});
