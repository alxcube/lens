import type { GpuFallbackReason, GpuOption } from "../distortion-processing";

/**
 * Devices requested from `GPU` objects, by object. A lost device is dropped,
 * so the next distortion requests a new one.
 */
const devices = new WeakMap<GPU, Promise<GPUDevice | null>>();

/**
 * Devices of `devices` that are ready (resolved and not lost), by object.
 */
const readyDevices = new WeakMap<GPU, GPUDevice>();

/**
 * Loss information of lost devices, by device.
 */
const lostDevices = new WeakMap<GPUDevice, GPUDeviceLostInfo>();

/**
 * Devices whose `lost` promise watchDeviceLoss() listens to.
 */
const watchedDevices = new WeakSet<GPUDevice>();

/**
 * Listens to the `lost` promise of given device, once per device however
 * many runs use it: the promise stays pending for as long as the device
 * lives, so a listener per run would keep every run (and its source image)
 * in memory until then. getDeviceLoss() gives what it receives.
 *
 * @internal
 * @param device
 */
export function watchDeviceLoss(device: GPUDevice): void {
  if (watchedDevices.has(device)) {
    return;
  }
  watchedDevices.add(device);
  device.lost.then(
    (info) => {
      lostDevices.set(device, info);
    },
    // `lost` never rejects in the WebGPU spec; don't report it if it does.
    () => undefined
  );
}

/**
 * Returns the loss information of given device if it is lost (and watched
 * by watchDeviceLoss()).
 *
 * @internal
 * @param device
 */
export function getDeviceLoss(
  device: GPUDevice
): GPUDeviceLostInfo | undefined {
  return lostDevices.get(device);
}

/**
 * Checks if passed object is a GPUDevice (rather than a GPU).
 *
 * @internal
 * @param obj
 */
export function isGpuDevice(obj: unknown): obj is GPUDevice {
  return (
    typeof obj === "object" &&
    obj !== null &&
    typeof (obj as Partial<GPUDevice>).createComputePipeline === "function" &&
    typeof (obj as Partial<GPUDevice>).queue === "object"
  );
}

/**
 * Returns `navigator.gpu`, if any.
 */
function getNavigatorGpu(): GPU | undefined {
  return typeof navigator !== "undefined" && navigator.gpu
    ? navigator.gpu
    : undefined;
}

/**
 * Requests an adapter and a device with the adapter's buffer size limits.
 * Resolves with null if there is no adapter or the request fails.
 *
 * @param gpu
 */
async function requestDevice(gpu: GPU): Promise<GPUDevice | null> {
  try {
    const adapter = await gpu.requestAdapter();
    if (!adapter) {
      return null;
    }
    const { maxStorageBufferBindingSize, maxBufferSize } = adapter.limits;
    return await adapter.requestDevice({
      requiredLimits: { maxStorageBufferBindingSize, maxBufferSize },
    });
  } catch {
    // Dawn (the `webgpu` package) throws when it finds no backend.
    return null;
  }
}

/**
 * Returns the device to run on: given device as is, otherwise a device of
 * given (or the navigator's) GPU object, requested once per object and
 * cached until lost. Resolves with the fallback reason when there is none.
 *
 * @internal
 * @param gpu
 */
export async function acquireDevice(
  gpu?: GpuOption
): Promise<GPUDevice | GpuFallbackReason> {
  if (isGpuDevice(gpu)) {
    return gpu;
  }
  const gpuObject = gpu ?? getNavigatorGpu();
  if (!gpuObject) {
    return "webgpu-unavailable";
  }
  let device = devices.get(gpuObject);
  if (!device) {
    const requested = requestDevice(gpuObject);
    device = requested;
    devices.set(gpuObject, requested);
    void requested.then((d) => {
      if (!d) {
        devices.delete(gpuObject);
        return;
      }
      if (devices.get(gpuObject) === requested) {
        readyDevices.set(gpuObject, d);
      }
      watchDeviceLoss(d);
      d.lost.then(
        () => forgetDevice(gpuObject, d),
        () => undefined
      );
    });
  }
  return (await device) ?? "no-adapter";
}

/**
 * Returns the device acquireDevice() would resolve with at once, if there
 * is one: given device, or the cached, ready device of given (or the
 * navigator's) GPU object.
 *
 * @internal
 * @param gpu
 */
export function getReadyDevice(gpu?: GpuOption): GPUDevice | undefined {
  if (isGpuDevice(gpu)) {
    return gpu;
  }
  const gpuObject = gpu ?? getNavigatorGpu();
  return gpuObject ? readyDevices.get(gpuObject) : undefined;
}

/**
 * Drops the cached device of given GPU object if it is given device (lost,
 * or failed), so the next acquireDevice() requests a new one. Does nothing
 * for a device that was passed in: it isn't cached.
 *
 * @internal
 * @param gpu
 * @param device
 */
export function forgetDevice(
  gpu: GpuOption | undefined,
  device: GPUDevice
): void {
  if (isGpuDevice(gpu)) {
    return;
  }
  const gpuObject = gpu ?? getNavigatorGpu();
  if (gpuObject && readyDevices.get(gpuObject) === device) {
    readyDevices.delete(gpuObject);
    devices.delete(gpuObject);
  }
}

/**
 * GPU objects and devices passed to (or defaulted by) prepareGpu().
 */
const preparedGpus = new WeakSet<GPU | GPUDevice>();

/**
 * Returns the GPU object or device that the devices of given `gpu` option
 * are cached for, if any.
 *
 * @param gpu
 */
function cacheKey(gpu: GpuOption | undefined): GPU | GPUDevice | undefined {
  return isGpuDevice(gpu) ? gpu : (gpu ?? getNavigatorGpu());
}

/**
 * Marks given (or the navigator's) GPU object or device as prepared by
 * prepareGpu(): `"auto"` then counts its ready device as warm, even for a
 * pipeline it has yet to compile.
 *
 * @internal
 * @param gpu
 */
export function markPrepared(gpu: GpuOption | undefined): void {
  const key = cacheKey(gpu);
  if (key) {
    preparedGpus.add(key);
  }
}

/**
 * Returns true if given (or the navigator's) GPU object or device was
 * prepared by prepareGpu().
 *
 * @internal
 * @param gpu
 */
export function isPrepared(gpu: GpuOption | undefined): boolean {
  const key = cacheKey(gpu);
  return key !== undefined && preparedGpus.has(key);
}
