import { describe, expect, it } from "vitest";
import {
  acquireDevice,
  forgetDevice,
  forgetPipelines,
  getReadyDevice,
  hasPipeline,
  isGpuDevice,
} from "../../../src/gpu/internal";

/**
 * Fake GPUDevice: enough for isGpuDevice() and the lost promise.
 */
function fakeDevice(): GPUDevice & { lose(): void } {
  let lose!: () => void;
  const lost = new Promise<void>((resolve) => (lose = resolve));
  return {
    createComputePipeline: () => undefined,
    queue: {},
    lost,
    lose,
  } as unknown as GPUDevice & { lose(): void };
}

/**
 * Fake GPU counting adapter requests.
 *
 * @param adapter What requestAdapter() does.
 */
function fakeGpu(adapter: () => Promise<unknown>): GPU & { requests: number } {
  const gpu = {
    requests: 0,
    requestAdapter: () => {
      gpu.requests++;
      return adapter();
    },
  };
  return gpu as unknown as GPU & { requests: number };
}

function fakeAdapter(device: GPUDevice, requiredLimits: unknown[] = []) {
  return {
    limits: { maxStorageBufferBindingSize: 1024, maxBufferSize: 2048 },
    requestDevice: async (descriptor: { requiredLimits: unknown }) => {
      requiredLimits.push(descriptor.requiredLimits);
      return device;
    },
  };
}

describe("isGpuDevice() function", () => {
  it("should tell a GPUDevice from a GPU", () => {
    expect(isGpuDevice(fakeDevice())).toBe(true);
    expect(isGpuDevice(fakeGpu(async () => null))).toBe(false);
    expect(isGpuDevice(undefined)).toBe(false);
  });
});

describe("acquireDevice() function", () => {
  it("should return given device as is", async () => {
    const device = fakeDevice();
    expect(await acquireDevice(device)).toBe(device);
  });

  it('should resolve with "webgpu-unavailable" without gpu option and navigator.gpu', async () => {
    expect(await acquireDevice()).toBe("webgpu-unavailable");
  });

  it('should resolve with "no-adapter" when there is no adapter or the request throws', async () => {
    expect(await acquireDevice(fakeGpu(async () => null))).toBe("no-adapter");
    expect(
      await acquireDevice(
        fakeGpu(async () => {
          throw new Error("no suitable backends found");
        })
      )
    ).toBe("no-adapter");
  });

  it("should request the device with the adapter's buffer limits, once per GPU", async () => {
    const device = fakeDevice();
    const limits: unknown[] = [];
    const gpu = fakeGpu(async () => fakeAdapter(device, limits));
    expect(await acquireDevice(gpu)).toBe(device);
    expect(await acquireDevice(gpu)).toBe(device);
    expect(gpu.requests).toBe(1);
    expect(limits).toEqual([
      { maxStorageBufferBindingSize: 1024, maxBufferSize: 2048 },
    ]);
  });

  it("should request a new device after the cached one is lost", async () => {
    const first = fakeDevice();
    const second = fakeDevice();
    const devices = [first, second];
    const gpu = fakeGpu(async () => fakeAdapter(devices.shift()!));
    expect(await acquireDevice(gpu)).toBe(first);
    first.lose();
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(await acquireDevice(gpu)).toBe(second);
  });

  it("should retry after a failed request", async () => {
    let adapter: unknown = null;
    const gpu = fakeGpu(async () => adapter);
    expect(await acquireDevice(gpu)).toBe("no-adapter");
    const device = fakeDevice();
    adapter = fakeAdapter(device);
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(await acquireDevice(gpu)).toBe(device);
  });
});

describe("getReadyDevice() function", () => {
  it("should return a device passed in, and a GPU's device once it is ready", async () => {
    const device = fakeDevice();
    expect(getReadyDevice(device)).toBe(device);
    const gpu = fakeGpu(async () => fakeAdapter(device));
    expect(getReadyDevice(gpu)).toBeUndefined();
    const acquiring = acquireDevice(gpu);
    expect(getReadyDevice(gpu)).toBeUndefined();
    await acquiring;
    expect(getReadyDevice(gpu)).toBe(device);
    expect(getReadyDevice()).toBeUndefined();
  });

  it("should forget a lost device", async () => {
    const device = fakeDevice();
    const gpu = fakeGpu(async () => fakeAdapter(device));
    await acquireDevice(gpu);
    device.lose();
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(getReadyDevice(gpu)).toBeUndefined();
  });
});

describe("forgetDevice() function", () => {
  it("should drop the cached device, so the next acquisition requests a new one", async () => {
    const first = fakeDevice();
    const second = fakeDevice();
    const devices = [first, second];
    const gpu = fakeGpu(async () => fakeAdapter(devices.shift()!));
    expect(await acquireDevice(gpu)).toBe(first);
    // Another device: nothing happens.
    forgetDevice(gpu, second);
    expect(await acquireDevice(gpu)).toBe(first);
    forgetDevice(gpu, first);
    expect(getReadyDevice(gpu)).toBeUndefined();
    expect(await acquireDevice(gpu)).toBe(second);
    expect(gpu.requests).toBe(2);
  });
});

describe("hasPipeline() and forgetPipelines() functions", () => {
  it("should tell an unknown device has no pipeline, and forget without one", () => {
    const device = fakeDevice();
    const components = {
      mapper: { key: "m", code: "" },
      virtualPixel: { key: "v", code: "" },
      interpolation: { key: "i", code: "" },
      resampler: { key: "r", code: "" },
    };
    expect(hasPipeline(device, components)).toBe(false);
    forgetPipelines(device);
    expect(hasPipeline(device, components)).toBe(false);
  });
});
