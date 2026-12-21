import type { GpuFallbackReason, GpuOption } from "../distortion-processing";

/**
 * Devices requested from `GPU` objects, by object. A lost device is dropped,
 * so the next distortion requests a new one.
 */
const devices = new WeakMap<GPU, Promise<GPUDevice | null>>();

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
    device = requestDevice(gpuObject);
    devices.set(gpuObject, device);
    void device.then((d) => {
      if (!d) {
        devices.delete(gpuObject);
        return;
      }
      void d.lost.then(() => {
        if (devices.get(gpuObject) === device) {
          devices.delete(gpuObject);
        }
      });
    });
  }
  return (await device) ?? "no-adapter";
}
