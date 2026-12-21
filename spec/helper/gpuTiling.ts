import { describe, expect, it } from "vitest";
import {
  AbortException,
  distort,
  type DistortionResult,
  ImageDataAdapter,
  type ImageDataLike,
  InterpolationMethod,
  serviceContainer,
  VirtualPixelMethod,
} from "../../src";
import {
  AUTO_MIN_PIXELS_COLD,
  AUTO_MIN_PIXELS_COLD_EWA,
  AUTO_MIN_PIXELS_WARM,
  type GpuRunLimits,
  type GpuRunStats,
  registerGpuBackend,
  registerGpuBackendWithOptions,
} from "../../src/gpu/internal";
import {
  compareImages,
  createGpuTestImage,
  GPU_CASES,
  type GpuCase,
  runGpuCase,
} from "./gpuCpuComparison";
import {
  GPUOutOfMemoryError,
  GPUValidationError,
  wrapDevice,
  wrapGpu,
} from "./gpuDeviceProxy";
import { expectEwaMatch, withEwa } from "./gpuEwaComparison";

/**
 * Runs a case on GPU with given run limits (the backend registered with
 * them for the call), and returns its result and run statistics.
 *
 * @param testCase
 * @param gpu
 * @param limits
 * @param interpolationMethod
 */
export async function runWithLimits(
  testCase: GpuCase,
  gpu: GPU | GPUDevice,
  limits: Partial<GpuRunLimits> = {},
  interpolationMethod = InterpolationMethod.BILINEAR
): Promise<{
  result: DistortionResult<ImageDataLike>;
  stats?: GpuRunStats;
}> {
  let stats: GpuRunStats | undefined;
  registerGpuBackendWithOptions(serviceContainer, {
    limits,
    onRunStats: (s) => {
      stats = s;
    },
  });
  try {
    const result = await runGpuCase(
      testCase,
      interpolationMethod,
      "gpu",
      gpu as GPU
    );
    return { result, stats };
  } finally {
    registerGpuBackend();
  }
}

/**
 * A tiling case: run with `limits` (small tiles, small buffers, small
 * dispatches), it must give exactly the output of a run with
 * `reference` limits (default: the device's).
 */
interface TilingCase {
  testCase: GpuCase;
  limits: Partial<GpuRunLimits>;
  reference?: Partial<GpuRunLimits>;
  interpolationMethod?: InterpolationMethod;
  /** The case uploads source regions (the source exceeds maxBufferBytes). */
  regions?: boolean;
  /** The case has heavy EWA pixels. */
  heavy?: boolean;
}

/**
 * Perspective with the horizon in view (GPU_CASES).
 */
const HORIZON = GPU_CASES.find(({ name }) =>
  name.startsWith("Perspective with the horizon in view")
) as GpuCase;

/**
 * Tiling cases. The 64 × 48 test source is 12 KiB: maxBufferBytes below
 * that uploads regions.
 */
export const TILING_CASES: TilingCase[] = [
  {
    testCase: {
      name: "rotation, best fit, Edge, point",
      distortion: "SRT",
      args: [0.8, 30],
      options: { viewport: "bestFit" },
    },
    limits: { maxTileBytes: 1024, maxBufferBytes: 4096, dispatchCost: 1000 },
    regions: true,
  },
  {
    testCase: {
      // Reads left of the source (wrapped: the region spans the source
      // width) and, by the Catrom neighbourhood, above and below it (the
      // background: no read).
      name: "translation reading left of the source, HorizontalTile, Catrom",
      distortion: "AffineProjection",
      args: [1, 0, 0, 1, 20, 0],
      options: { virtualPixelMethod: VirtualPixelMethod.HORIZONTAL_TILE },
    },
    interpolationMethod: InterpolationMethod.CATROM,
    limits: { maxTileBytes: 2048, maxBufferBytes: 4096 },
    regions: true,
  },
  {
    testCase: withEwa({
      name: "rotation, HorizontalTile, EWA Lanczos",
      distortion: "SRT",
      args: [0.7, -20],
      options: {
        virtualPixelMethod: VirtualPixelMethod.HORIZONTAL_TILE,
        filter: "Lanczos",
      },
    }),
    limits: { maxTileBytes: 1024, maxBufferBytes: 8192, dispatchCost: 4000 },
    regions: true,
  },
  {
    testCase: withEwa({
      ...HORIZON,
      name: "Perspective horizon, Edge, EWA, heavy pixels",
    }),
    reference: { heavyPixelCost: 256 },
    limits: {
      heavyPixelCost: 256,
      heavyListCapacity: 8,
      maxBatchSlices: 3,
      dispatchCost: 2000,
      maxTileBytes: 4096,
    },
    heavy: true,
  },
  {
    // One planned tile, split because it has more heavy pixels than the
    // list holds.
    testCase: withEwa({
      ...HORIZON,
      name: "Perspective horizon, Edge, EWA, one tile split by its heavy pixels",
    }),
    reference: { heavyPixelCost: 256 },
    limits: { heavyPixelCost: 256, heavyListCapacity: 4 },
    heavy: true,
  },
  {
    // 128 × 96 source (48 KiB); a tile of 8 rows reads about 128 × 40
    // source pixels (20 KiB). Ellipses of ~450 samples.
    testCase: withEwa({
      name: "scale-down x0.25, Edge, EWA, heavy pixels, source regions",
      distortion: "SRT",
      args: [0.25, 0],
      size: 128,
    }),
    reference: { heavyPixelCost: 256 },
    limits: {
      heavyPixelCost: 256,
      heavyListCapacity: 64,
      maxTileBytes: 4096,
      maxBufferBytes: 32768,
    },
    regions: true,
    heavy: true,
  },
  {
    testCase: {
      name: "fractional origin, output scaling 2, Mirror",
      distortion: "SRT",
      args: [0.9, 15],
      options: {
        outputScaling: 2,
        viewport: { x1: -10.5, y1: 3.25, x2: 50.5, y2: 40.25 },
        virtualPixelMethod: VirtualPixelMethod.MIRROR,
      },
    },
    limits: { maxTileBytes: 4096, dispatchCost: 3000 },
  },
  {
    testCase: {
      name: "Shepards, 25 points",
      distortion: "Shepards",
      args: GPU_CASES.find(({ distortion }) => distortion === "Shepards")?.args,
    },
    limits: { maxTileBytes: 4096, dispatchCost: 2000 },
  },
];

/**
 * Output scaling and fractional origin cases (GPU vs CPU).
 */
export const SCALING_CASES: GpuCase[] = [
  {
    name: "output scaling 2, rotation",
    distortion: "SRT",
    args: [0.9, 20],
    options: { outputScaling: 2 },
  },
  {
    name: "output scaling 1.5, Perspective, best fit",
    distortion: "Perspective",
    args: [0, 0, 3, 2, 63, 0, 60, 5, 0, 47, 1, 44, 63, 47, 58, 40],
    options: { outputScaling: 1.5, viewport: "bestFit" },
  },
  {
    name: "fractional origin",
    distortion: "SRT",
    args: [0.9, 20],
    options: { viewport: { x1: 0.5, y1: 0.25, x2: 40.5, y2: 30.25 } },
  },
  {
    name: "fractional x origin, output scaling 3",
    distortion: "SRT",
    args: [0.9, 20],
    options: {
      outputScaling: 3,
      viewport: { x1: -3.5, y1: 2, x2: 30.5, y2: 25 },
    },
  },
];

/**
 * Expects the result to match CPU within the Bilinear tolerance.
 *
 * @param testCase
 * @param gpu
 */
async function expectCpuMatch(testCase: GpuCase, gpu: GPU): Promise<void> {
  const cpu = await runGpuCase(testCase, InterpolationMethod.BILINEAR, "cpu");
  const result = await runGpuCase(
    testCase,
    InterpolationMethod.BILINEAR,
    "gpu",
    gpu
  );
  expect(result.fallbackReason).toBeUndefined();
  expect(result.backend).toBe("gpu");
  expect(result.image.getViewport()).toEqual(cpu.image.getViewport());
  expect(
    compareImages(cpu.image.getResource(), result.image.getResource())
      .pixelsBeyondTolerance
  ).toBe(0);
}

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
 * Defines the session 4 GPU specs: output scaling, tiles and source regions,
 * cost-split dispatches and heavy pixels (tiled outputs equal untiled ones
 * exactly), abort, device loss and errors, `backend: "auto"`.
 *
 * @param environment Name for the describe block.
 * @param gpu GPU object, or the reason there is none.
 * @param subset Fewer cases (SwiftShader is slow).
 */
export function describeGpuTiling(
  environment: string,
  gpu: { gpu: GPU; adapter: string } | { skipReason: string },
  subset = false
): void {
  describe.skipIf("skipReason" in gpu)(`GPU runs (${environment})`, () => {
    registerGpuBackend();
    const gpuObject = "gpu" in gpu ? gpu.gpu : (undefined as unknown as GPU);

    describe("output scaling and fractional origin", () => {
      for (const testCase of subset ? SCALING_CASES.slice(2) : SCALING_CASES) {
        it(`should match CPU: ${testCase.name}`, async () => {
          await expectCpuMatch(testCase, gpuObject);
        });
      }

      it("should match CPU with EWA and output scaling 2", async () => {
        await expectEwaMatch(withEwa(SCALING_CASES[0]), gpuObject);
      });

      it("should keep the pixels the CPU loop never writes (fractional origin)", async () => {
        const testCase = SCALING_CASES[2];
        const cpu = await runGpuCase(
          testCase,
          InterpolationMethod.NEAREST,
          "cpu"
        );
        const result = await runGpuCase(
          testCase,
          InterpolationMethod.NEAREST,
          "gpu",
          gpuObject
        );
        expect(result.backend).toBe("gpu");
        const a = cpu.image.getResource().data;
        const b = result.image.getResource().data;
        // loopShift = 1 + width: the last row and one pixel.
        const unwritten = (41 + 1) * 4;
        expect(Array.from(b.subarray(b.length - unwritten))).toEqual(
          Array.from(a.subarray(a.length - unwritten))
        );
        // And the pixel before them, written from the wrapped loop position.
        expect(b[b.length - unwritten - 1]).toBe(a[a.length - unwritten - 1]);
      });

      it('should run on CPU with "unsupported-option" for a fractional output size', async () => {
        const testCase: GpuCase = {
          name: "fractional size",
          distortion: "SRT",
          args: [0.9, 20],
          options: {
            outputScaling: 1.5,
            viewport: { x1: 0, y1: 0, x2: 40, y2: 30 },
          },
        };
        const cpu = await runGpuCase(
          testCase,
          InterpolationMethod.BILINEAR,
          "cpu"
        );
        const result = await runGpuCase(
          testCase,
          InterpolationMethod.BILINEAR,
          "gpu",
          gpuObject
        );
        expect(result.backend).toBe("cpu");
        expect(result.fallbackReason).toBe("unsupported-option");
        expect(result.image.getResource()).toEqual(cpu.image.getResource());
      });
    });

    describe("tiles, source regions and split dispatches", () => {
      const cases = subset ? [TILING_CASES[0], TILING_CASES[3]] : TILING_CASES;
      for (const tilingCase of cases) {
        it(`should equal the untiled output exactly: ${tilingCase.testCase.name}`, async () => {
          const interpolation =
            tilingCase.interpolationMethod ?? InterpolationMethod.BILINEAR;
          const reference = await runWithLimits(
            tilingCase.testCase,
            gpuObject,
            tilingCase.reference,
            interpolation
          );
          const tiled = await runWithLimits(
            tilingCase.testCase,
            gpuObject,
            tilingCase.limits,
            interpolation
          );
          expect(reference.result.backend).toBe("gpu");
          expect(tiled.result.fallbackReason).toBeUndefined();
          expect(tiled.result.backend).toBe("gpu");
          expect(tiled.result.fallbackReason).toBeUndefined();
          const stats = tiled.stats as GpuRunStats;
          expect(stats.tiles).toBeGreaterThan(1);
          expect(stats.dispatches).toBeGreaterThan(stats.tiles);
          if (tilingCase.regions) {
            // Tiles split for the heavy list upload their region again.
            expect(stats.regions).toBeGreaterThanOrEqual(stats.tiles);
          }
          if (tilingCase.heavy) {
            expect(stats.heavyPixels).toBeGreaterThan(0);
            expect(reference.stats?.heavyPixels).toBe(stats.heavyPixels);
          }
          expect(tiled.result.image.getResource()).toEqual(
            reference.result.image.getResource()
          );
        });
      }

      it('should run on CPU with "image-too-large" when one tile\'s source region exceeds the buffer limit', async () => {
        // Tile virtual pixels around a rotated source: every tile reads the
        // whole source, 12 KiB.
        const testCase: GpuCase = {
          name: "rotation, Tile",
          distortion: "SRT",
          args: [0.5, 30],
          options: { virtualPixelMethod: VirtualPixelMethod.TILE },
        };
        const cpu = await runGpuCase(
          testCase,
          InterpolationMethod.BILINEAR,
          "cpu"
        );
        const { result } = await runWithLimits(testCase, gpuObject, {
          maxBufferBytes: 8192,
        });
        expect(result.backend).toBe("cpu");
        expect(result.fallbackReason).toBe("image-too-large");
        expect(result.image.getResource()).toEqual(cpu.image.getResource());
      });

      it("should check the abort signal between dispatches", async () => {
        const controller = new AbortController();
        let submits = 0;
        const device = wrapDevice(await requestDevice(gpuObject), {
          onSubmit: (n) => {
            submits = n;
            if (n === 3) {
              controller.abort(new AbortException("stop"));
            }
          },
        });
        const promise = runWithLimits(
          {
            ...TILING_CASES[0].testCase,
            options: {
              ...TILING_CASES[0].testCase.options,
              abortSignal: controller.signal,
            },
          },
          device,
          { dispatchCost: 500 }
        );
        await expect(promise).rejects.toThrow("stop");
        // At most one more dispatch after the aborting one.
        expect(submits).toBeLessThanOrEqual(4);
        device.destroy();
      });
    });

    describe("device loss and errors", () => {
      const testCase = TILING_CASES[0].testCase;

      it('should run on CPU with "device-lost" when a device passed in is lost mid-run, writing nothing of the GPU run', async () => {
        const cpu = await runGpuCase(
          testCase,
          InterpolationMethod.BILINEAR,
          "cpu"
        );
        const device = wrapDevice(await requestDevice(gpuObject), {
          onSubmit: (n, real) => {
            if (n === 3) {
              real.destroy();
            }
          },
        });
        const { result } = await runWithLimits(testCase, device, {
          dispatchCost: 1000,
        });
        expect(result.backend).toBe("cpu");
        expect(result.fallbackReason).toBe("device-lost");
        expect(result.image.getResource()).toEqual(cpu.image.getResource());
      });

      it("should retry once on a new device when the cached device is lost mid-run", async () => {
        const { result: reference } = await runWithLimits(testCase, gpuObject);
        const wrapped = wrapGpu(gpuObject, (index) =>
          index === 0
            ? {
                onSubmit: (n, real) => {
                  if (n === 3) {
                    real.destroy();
                  }
                },
              }
            : {}
        );
        const { result } = await runWithLimits(testCase, wrapped, {
          dispatchCost: 1000,
        });
        expect(result.backend).toBe("gpu");
        expect(result.fallbackReason).toBeUndefined();
        expect(wrapped.devices.length).toBe(2);
        expect(result.image.getResource()).toEqual(
          reference.image.getResource()
        );
        wrapped.devices.forEach((device) => device.destroy());
      });

      it("should request a new device when the cached one was lost between runs", async () => {
        const wrapped = wrapGpu(gpuObject);
        const first = await runWithLimits(testCase, wrapped);
        expect(first.result.backend).toBe("gpu");
        wrapped.devices[0].destroy();
        const second = await runWithLimits(testCase, wrapped);
        expect(second.result.backend).toBe("gpu");
        expect(wrapped.devices.length).toBe(2);
        expect(second.result.image.getResource()).toEqual(
          first.result.image.getResource()
        );
        wrapped.devices.forEach((device) => device.destroy());
      });

      it('should run on CPU with "device-lost" when the retry fails too', async () => {
        const wrapped = wrapGpu(gpuObject, () => ({
          onSubmit: (n, real) => {
            if (n === 2) {
              real.destroy();
            }
          },
        }));
        const { result } = await runWithLimits(testCase, wrapped, {
          dispatchCost: 1000,
        });
        expect(result.backend).toBe("cpu");
        expect(result.fallbackReason).toBe("device-lost");
        expect(wrapped.devices.length).toBe(2);
      });

      it("should retry with smaller tiles after running out of memory", async () => {
        const { result: reference } = await runWithLimits(testCase, gpuObject);
        let injected = 0;
        const device = wrapDevice(await requestDevice(gpuObject), {
          popErrorScope: async (_device, error) => {
            const real = await error;
            // The first error scope of the first run only.
            if (injected++ === 0) {
              return new GPUOutOfMemoryError() as unknown as GPUError;
            }
            return real;
          },
        });
        const { result } = await runWithLimits(testCase, device);
        expect(result.backend).toBe("gpu");
        expect(result.fallbackReason).toBeUndefined();
        expect(injected).toBeGreaterThan(1);
        expect(result.image.getResource()).toEqual(
          reference.image.getResource()
        );
        device.destroy();
      });

      it('should run on CPU with "out-of-memory" when the retry runs out of memory too', async () => {
        const device = wrapDevice(await requestDevice(gpuObject), {
          popErrorScope: async (_device, error) => {
            await error;
            return new GPUOutOfMemoryError() as unknown as GPUError;
          },
        });
        const { result } = await runWithLimits(testCase, device);
        expect(result.backend).toBe("cpu");
        expect(result.fallbackReason).toBe("out-of-memory");
        device.destroy();
      });

      it('should run on CPU with "gpu-error" after a validation error, without retrying', async () => {
        let runs = 0;
        const device = wrapDevice(await requestDevice(gpuObject), {
          onSubmit: (n) => {
            if (n === 1) {
              runs++;
            }
          },
          popErrorScope: async (_device, error) => {
            await error;
            return new GPUValidationError() as unknown as GPUError;
          },
        });
        const { result } = await runWithLimits(testCase, device);
        expect(result.backend).toBe("cpu");
        expect(result.fallbackReason).toBe("gpu-error");
        expect(runs).toBe(1);
        device.destroy();
      });
    });

    describe('backend: "auto"', () => {
      /**
       * Runs Affine (point) or Affine (EWA) onto a width × height output.
       */
      const runAuto = (
        gpu: GPU | GPUDevice,
        width: number,
        height: number,
        ewa = false
      ) =>
        distort(
          new ImageDataAdapter(createGpuTestImage(64, 48)),
          "SRT",
          [0.5, 10],
          {
            backend: "auto",
            gpu: gpu as GPU,
            viewport: { x: 0, y: 0, width, height },
            preferredResampler: ewa ? "ewa" : "point",
            virtualPixelMethod: VirtualPixelMethod.EDGE,
          }
        );

      it('should run small outputs on CPU with "below-auto-threshold", without requesting a device', async () => {
        const wrapped = wrapGpu(gpuObject);
        const result = await runAuto(wrapped, 64, 48);
        expect(result.backend).toBe("cpu");
        expect(result.fallbackReason).toBe("below-auto-threshold");
        expect(wrapped.adapterRequests).toBe(0);
      });

      if (subset) {
        return;
      }

      it("should run on GPU from the warm threshold once the device and pipeline are ready", async () => {
        const device = await requestDevice(gpuObject);
        const side = Math.sqrt(AUTO_MIN_PIXELS_WARM);
        // Cold: below the cold threshold.
        expect((await runAuto(device, side, side)).fallbackReason).toBe(
          "below-auto-threshold"
        );
        // Compile the pipeline.
        const forced = await distort(
          new ImageDataAdapter(createGpuTestImage(64, 48)),
          "SRT",
          [0.5, 10],
          {
            backend: "gpu",
            gpu: device as unknown as GPU,
            preferredResampler: "point",
            virtualPixelMethod: VirtualPixelMethod.EDGE,
          }
        );
        expect(forced.backend).toBe("gpu");
        const warm = await runAuto(device, side, side);
        expect(warm.backend).toBe("gpu");
        expect(warm.fallbackReason).toBeUndefined();
        expect((await runAuto(device, side - 1, side)).fallbackReason).toBe(
          "below-auto-threshold"
        );
        device.destroy();
      });

      it("should run on GPU from the cold thresholds (point and EWA)", async () => {
        const side = Math.sqrt(AUTO_MIN_PIXELS_COLD);
        const point = wrapGpu(gpuObject);
        expect((await runAuto(point, side - 1, side)).fallbackReason).toBe(
          "below-auto-threshold"
        );
        expect((await runAuto(point, side, side)).backend).toBe("gpu");
        const ewaSide = Math.sqrt(AUTO_MIN_PIXELS_COLD_EWA);
        const ewa = wrapGpu(gpuObject);
        expect(
          (await runAuto(ewa, ewaSide - 1, ewaSide, true)).fallbackReason
        ).toBe("below-auto-threshold");
        expect((await runAuto(ewa, ewaSide, ewaSide, true)).backend).toBe(
          "gpu"
        );
        [...point.devices, ...ewa.devices].forEach((d) => d.destroy());
      });
    });
  });
}
