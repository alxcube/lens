/**
 * Hooks of a wrapped GPUDevice.
 */
export interface DeviceHooks {
  /**
   * Called before every queue.submit() with its 1-based number.
   *
   * @param submits
   * @param device The real device.
   */
  onSubmit?(submits: number, device: GPUDevice): void;

  /**
   * Called before every createShaderModule() (one per compiled pipeline).
   */
  onCreateShaderModule?(): void;

  /**
   * Replaces popErrorScope(): called with the real device and its result.
   *
   * @param device
   * @param error
   */
  popErrorScope?(
    device: GPUDevice,
    error: Promise<GPUError | null>
  ): Promise<GPUError | null>;
}

/**
 * Returns an object behaving as `target` (methods bound to it), with some
 * properties replaced.
 *
 * @param target
 * @param overrides
 */
function wrap<T extends object>(target: T, overrides: Partial<T>): T {
  return new Proxy(target, {
    get(t, key) {
      if (key in overrides) {
        return overrides[key as keyof T];
      }
      const value = Reflect.get(t, key, t) as unknown;
      return typeof value === "function"
        ? (value as (...args: unknown[]) => unknown).bind(t)
        : value;
    },
  });
}

/**
 * Wraps a real GPUDevice so that specs can count submissions, abort or
 * destroy the device mid-run, or inject errors. Lens sees the wrapper as
 * a GPUDevice (and caches pipelines by it).
 *
 * @param device
 * @param hooks
 */
export function wrapDevice(device: GPUDevice, hooks: DeviceHooks): GPUDevice {
  let submits = 0;
  const queue = wrap(device.queue, {
    submit(commandBuffers: Iterable<GPUCommandBuffer>) {
      submits++;
      hooks.onSubmit?.(submits, device);
      device.queue.submit(commandBuffers);
    },
  });
  return wrap(device, {
    queue,
    createShaderModule(descriptor: GPUShaderModuleDescriptor) {
      hooks.onCreateShaderModule?.();
      return device.createShaderModule(descriptor);
    },
    ...(hooks.popErrorScope
      ? {
          popErrorScope: () =>
            hooks.popErrorScope!(device, device.popErrorScope()),
        }
      : {}),
  });
}

/**
 * Wraps a GPU object so that every device it gives is wrapped with the
 * hooks returned by `hooksFor` (called with the device's 0-based number).
 * Counts adapter requests.
 *
 * @param gpu
 * @param hooksFor
 */
export function wrapGpu(
  gpu: GPU,
  hooksFor: (index: number) => DeviceHooks = () => ({})
): GPU & { adapterRequests: number; devices: GPUDevice[] } {
  const state = {
    adapterRequests: 0,
    devices: [] as GPUDevice[],
  };
  const wrapper = {
    async requestAdapter(options?: GPURequestAdapterOptions) {
      state.adapterRequests++;
      const adapter = await gpu.requestAdapter(options);
      if (!adapter) {
        return null;
      }
      return wrap(adapter, {
        async requestDevice(descriptor?: GPUDeviceDescriptor) {
          const device = await adapter.requestDevice(descriptor);
          state.devices.push(device);
          return wrapDevice(device, hooksFor(state.devices.length - 1));
        },
      });
    },
  };
  return Object.defineProperties(wrapper, {
    adapterRequests: { get: () => state.adapterRequests },
    devices: { get: () => state.devices },
  }) as unknown as GPU & { adapterRequests: number; devices: GPUDevice[] };
}

/**
 * Fake GPUOutOfMemoryError (Lens recognises it by its class name).
 */
export class GPUOutOfMemoryError extends Error {
  /**
   * Constructor.
   */
  constructor() {
    super("injected out of memory");
  }
}

/**
 * Fake GPUValidationError.
 */
export class GPUValidationError extends Error {
  /**
   * Constructor.
   */
  constructor() {
    super("injected validation error");
  }
}
