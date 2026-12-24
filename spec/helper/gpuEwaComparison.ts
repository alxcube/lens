import { describe, expect, it } from "vitest";
import {
  type ImageDataLike,
  InterpolationMethod,
  type ResampleFilter,
  type ResampleFilterPreset,
  VirtualPixelMethod,
} from "../../src";
import { registerGpuBackend } from "../../src/gpu/internal";
import { gridFromMapping, lambertLike } from "./gridMappings";
import {
  GPU_CASES,
  GPU_TOLERANCE,
  type GpuCase,
  measureGpuCase,
  SAMPLING_CASES,
  withVirtualPixels,
} from "./gpuCpuComparison";

/**
 * Difference of two equally sized images as seen when composited: alpha
 * per level, color scaled by the larger alpha (a color difference of a
 * nearly transparent pixel is invisible). A pixel is beyond tolerance when
 * its alpha differs by more than one level or its scaled color by more than
 * one level.
 *
 * Why: EWA divides the alpha-weighted color sum by the sum of the alpha
 * weights. Where the result is nearly transparent that divisor is tiny (and
 * filters with negative lobes make it the difference of larger sums), so
 * f32 rounding moves the straight color of a pixel with alpha 1-40 by up to
 * 10 levels, though the composited result changes by less than one.
 *
 * @param a
 * @param b
 */
export function compareComposited(
  a: ImageDataLike,
  b: ImageDataLike
): { maxDiff: number; pixelsBeyondTolerance: number } {
  let maxDiff = 0;
  let beyond = 0;
  for (let i = 0; i < a.data.length; i += 4) {
    const alpha = Math.max(a.data[i + 3], b.data[i + 3]);
    let diff = Math.abs(a.data[i + 3] - b.data[i + 3]);
    for (let c = 0; c < 3; c++) {
      diff = Math.max(
        diff,
        (Math.abs(a.data[i + c] - b.data[i + c]) * alpha) / 255
      );
    }
    maxDiff = Math.max(maxDiff, diff);
    if (diff > GPU_TOLERANCE.bilinearMaxChannelDiff) {
      beyond++;
    }
  }
  return { maxDiff, pixelsBeyondTolerance: beyond / (a.data.length / 4) };
}

/**
 * EWA pixels beyond tolerance allowed by default: one pixel, or this share
 * of the output if more. EWA has hair-trigger decisions like Nearest's
 * rounding: IM's divisor sanity test (`divisor <= MagickEpsilon`, then
 * interpolation instead of the weighted average) on a sum that cancels to
 * about 0 next to transparent areas, the Box filter's step at its support,
 * and a sample at the edge of the weight lookup table. Measured: at most one
 * such pixel per case (0.001-0.008 %).
 */
export const EWA_FLIP_TOLERANCE = 0.0001;

/**
 * Share of pixels beyond tolerance allowed in the horizon band of
 * Perspective cases: there the ellipse of an output pixel spans thousands
 * of source pixels and its centre is at |u|, |v| up to 10^4, where f32
 * loses the sub-pixel position (as for the point resampler, see
 * SAMPLING_CASES). Measured: at most 0.013 % (64 px case, 2 pixels), and
 * 0.06 % with periodic virtual pixels (SAMPLING_CASES' periodicTolerance
 * applies).
 */
export const EWA_HORIZON_TOLERANCE = 0.003;

/**
 * A custom filter preset (not in the presets pool): Welch-windowed Jinc with
 * blur, support 2.5.
 */
export const CUSTOM_PRESET: ResampleFilterPreset = {
  filterFunctionFactory: "Jinc",
  filterFunctionFactoryArgs: [],
  windowFunctionFactory: "Welch",
  windowFunctionFactoryArgs: [],
  support: 2.5,
  // The Welch window's first zero (1) over the window support.
  scale: 1 / 2.5,
  blur: 0.9,
};

/**
 * A custom ResampleFilter object (no weighting functions): a cone of
 * support 1.7. Its weights are only seen through the lookup table.
 */
export const CUSTOM_FILTER: ResampleFilter = {
  getWorkingSupport: () => 1.7,
  getWeight: (x) => Math.max(0, 1 - Math.abs(x) / 1.7),
};

/**
 * Resample filters of the comparison: the default (RobidouxSharp), built-in
 * filters of every kind (Jinc-windowed, sinc-based, Gaussian, Box, cubic)
 * and the two custom kinds.
 */
export const EWA_FILTERS: {
  name: string;
  filter?: string | ResampleFilterPreset | ResampleFilter;
  /**
   * The weight steps from 1 to 0 at the support (Box): a sample within f32
   * noise of the support edge flips in or out, as Nearest's rounding, so
   * GPU_TOLERANCE.nearestMaxDifferingPixels applies. Measured <= 0.016 %.
   */
  discontinuous?: boolean;
}[] = [
  { name: "default" },
  { name: "Robidoux", filter: "Robidoux" },
  { name: "Lanczos", filter: "Lanczos" },
  { name: "LanczosSharp", filter: "LanczosSharp" },
  { name: "Gaussian", filter: "Gaussian" },
  { name: "Box", filter: "Box", discontinuous: true },
  { name: "Mitchell", filter: "Mitchell" },
  { name: "custom preset", filter: CUSTOM_PRESET },
  { name: "custom ResampleFilter", filter: CUSTOM_FILTER },
];

/**
 * EWA-specific cases: strong scale-down (large ellipses), scale-up (the
 * ellipse clamped to the unit circle), Perspective with a horizon (from tiny
 * to impractically large ellipses), Arc and Polar.
 */
export const EWA_CASES: GpuCase[] = [
  {
    name: "scale-down x0.1, rotated, 512 px",
    distortion: "SRT",
    args: [0.1, 23],
    options: { viewport: "bestFit" },
    size: 512,
  },
  {
    name: "scale-down x0.37 anisotropic",
    distortion: "AffineProjection",
    args: [0.37, 0.05, 3, -0.02, 0.9, 1],
    options: { viewport: "bestFit" },
    size: 256,
  },
  {
    name: "scale-up x4.3, rotated",
    distortion: "SRT",
    args: [4.3, -12],
    options: { viewport: "bestFit" },
  },
  {
    name: "Perspective with the horizon in view",
    distortion: "Perspective",
    args: [
      0, 0, 26.3, 20.1, 63, 0, 37.2, 19.7, 0, 47, 0.4, 47.3, 63, 47, 62.8, 46.6,
    ],
    options: { viewport: { x: -40, y: -40, width: 150, height: 100 } },
    hasMatte: true,
    maxPixelsBeyondTolerance: EWA_HORIZON_TOLERANCE,
  },
  {
    name: "PerspectiveProjection, 256 px, horizon in view",
    distortion: "PerspectiveProjection",
    args: [1.2, 0.3, -20, 0.1, 1.1, 10, 0.0024, 0.0042],
    options: { viewport: { x: -150, y: -150, width: 550, height: 450 } },
    size: 256,
    hasMatte: true,
    maxPixelsBeyondTolerance: EWA_HORIZON_TOLERANCE,
  },
  {
    name: "Arc 120°, radii",
    distortion: "Arc",
    args: [120, 10, 60, 20],
  },
  { name: "Polar, 256 px", distortion: "Polar", args: [0], size: 256 },
  {
    name: "DePolar, radii and angles, best fit",
    distortion: "DePolar",
    args: [40, 5, 30, 20, -150, 150],
    options: { viewport: "bestFit" },
  },
  {
    name: "Polynomial order 3",
    distortion: "Polynomial",
    args: [
      3, 0, 0, 2, 1, 63, 0, 60, 5, 0, 47, 5, 44, 63, 47, 58, 40, 31, 23, 33, 25,
      15, 10, 17, 13, 45, 10, 44, 12, 15, 35, 14, 33, 45, 35, 47, 37, 31, 0, 31,
      2, 31, 47, 30, 45,
    ],
  },
  {
    name: "GridMapper bicubic, map projection scaled down, 256 px",
    distortion: gridFromMapping((x, y) => lambertLike(x * 2, y * 2), {
      x: 0,
      y: 0,
      width: 192,
      height: 144,
    }),
    options: { viewport: { x: 0, y: 0, width: 192, height: 144 } },
    size: 256,
  },
];

/**
 * Virtual pixel methods of the EWA comparison on SAMPLING_CASES: one of each
 * branch of EwaResampler (no-resampling test, 'limit reached' color).
 */
export const EWA_VIRTUAL_PIXEL_METHODS: VirtualPixelMethod[] = [
  VirtualPixelMethod.TRANSPARENT,
  VirtualPixelMethod.BACKGROUND,
  VirtualPixelMethod.EDGE,
  VirtualPixelMethod.TILE,
  VirtualPixelMethod.MIRROR,
  VirtualPixelMethod.HORIZONTAL_TILE,
  VirtualPixelMethod.VERTICAL_TILE_EDGE,
];

/**
 * An EWA case with given filter.
 *
 * @param testCase
 * @param filter
 */
export function withEwa(
  testCase: GpuCase,
  filter?: (typeof EWA_FILTERS)[number]
): GpuCase {
  return {
    ...testCase,
    ...(filter?.discontinuous
      ? {
          maxPixelsBeyondTolerance: Math.max(
            testCase.maxPixelsBeyondTolerance ?? 0,
            GPU_TOLERANCE.nearestMaxDifferingPixels
          ),
        }
      : {}),
    options: {
      ...testCase.options,
      preferredResampler: "ewa",
      ...(filter?.filter === undefined ? {} : { filter: filter.filter }),
    },
  };
}

/**
 * Heavy pixel cases: a 1024 × 768 source onto 2 × 2 output pixels, scaled
 * down by `scale`. With the default filter (support 2) the ellipse's semi
 * axes are 2·scale, and the scan visits about 4·(2·scale)² source pixels:
 * 1.44 M at scale 300, 7.8 M at 700 (below the CPU's own 'too large' limit
 * of 4 × the source area). Far above HEAVY_PIXEL_COST: the cooperative
 * scan computes them.
 *
 * @param name
 * @param scale
 * @param perspective A nearly affine Perspective (partial derivatives vary,
 *   so the GPU runs its cost pass) instead of Affine (constant, the cost is
 *   known from the ellipse).
 */
export function costGuardCase(
  name: string,
  scale: number,
  perspective: boolean
): GpuCase {
  const x = 1023 / scale;
  const y = 767 / scale;
  return withEwa({
    name,
    ...(perspective
      ? {
          distortion: "Perspective",
          // Control points [u, v, x, y]: the corners onto x × y, the last
          // one moved a little.
          args: [
            0,
            0,
            0,
            0,
            1023,
            0,
            x,
            0,
            0,
            767,
            0,
            y,
            1023,
            767,
            x * 1.004,
            y * 1.003,
          ],
        }
      : { distortion: "SRT", args: [0, 0, 1 / scale, 0] }),
    options: { viewport: { x: 0, y: 0, width: 2, height: 2 } },
    size: 1024,
  });
}

/**
 * Runs an EWA case on CPU and GPU and checks the composited difference
 * against the case's tolerance, and the matte.
 *
 * @param testCase
 * @param gpu
 */
export async function expectEwaMatch(
  testCase: GpuCase,
  gpu: GPU
): Promise<void> {
  const result = await measureGpuCase(
    testCase,
    InterpolationMethod.BILINEAR,
    gpu
  );
  expect(result.gpu.fallbackReason).toBeUndefined();
  expect(result.gpu.backend).toBe("gpu");
  expect(result.gpu.image.getViewport()).toEqual(
    result.cpu.image.getViewport()
  );
  const cpuImage = result.cpu.image.getResource();
  const composited = compareComposited(
    cpuImage,
    result.gpu.image.getResource()
  );
  const pixels = cpuImage.width * cpuImage.height;
  const allowed = Math.max(
    1,
    Math.floor(
      pixels * (testCase.maxPixelsBeyondTolerance ?? EWA_FLIP_TOLERANCE)
    )
  );
  expect(
    Math.round(composited.pixelsBeyondTolerance * pixels)
  ).toBeLessThanOrEqual(allowed);
  expect(result.matte.interiorMismatched).toBe(0);
  expect(result.matte.mismatched).toBeLessThanOrEqual(
    GPU_TOLERANCE.matteBoundaryMismatched
  );
  if (testCase.hasMatte) {
    expect(result.matte.mattePixels).toBeGreaterThan(0.01);
  }
}

/**
 * Defines specs comparing GPU and CPU EWA output: every GPU_CASES mapper
 * with the default filter, EWA_CASES with every EWA_FILTERS filter, and
 * SAMPLING_CASES with EWA_VIRTUAL_PIXEL_METHODS. Skipped when there is no
 * GPU.
 *
 * Measured 2026-12-21 (see the measurement notes in bench/README.md), the
 * worst of Dawn on an NVIDIA RTX 4070 (Vulkan), Dawn on lavapipe and
 * Chrome's SwiftShader:
 * * straight color: max 1 level on all but nearly transparent pixels;
 *   with alpha 1-40 up to 10 levels (tiny alpha-weighted divisor),
 *   which compareComposited() scales away;
 * * composited (compareComposited()): max 1 everywhere except the
 *   Perspective horizon band (<= 0.3 % of pixels, see EWA_CASES) and the
 *   BilinearForward fold pixel (GPU_CASES);
 * * the matte matches; mean channel difference <= 0.004.
 *
 * @param environment Name for the describe block.
 * @param gpu GPU object, or the reason there is none.
 * @param subset Run a subset (slow software rasterisers).
 */
export function describeGpuEwaComparison(
  environment: string,
  gpu: { gpu: GPU; adapter: string } | { skipReason: string },
  subset = false
): void {
  describe.skipIf("skipReason" in gpu)(
    `GPU vs CPU EWA (${environment})`,
    () => {
      registerGpuBackend();
      const device = "gpu" in gpu ? gpu.gpu : (undefined as unknown as GPU);

      // PerspectiveProjection at 512 px takes 5 s on CPU with EWA; EWA_CASES
      // has it at 256 px.
      const mapperCases = GPU_CASES.filter(
        (testCase) =>
          !testCase.name.startsWith("PerspectiveProjection, 512 px") &&
          (!subset || (testCase.size ?? 64) <= 64)
      );
      describe("every mapper, default filter", () => {
        for (const testCase of mapperCases) {
          it(`should match CPU: ${testCase.name}`, async () => {
            const horizon = testCase.name.includes("horizon");
            await expectEwaMatch(
              withEwa(
                horizon
                  ? {
                      ...testCase,
                      maxPixelsBeyondTolerance: EWA_HORIZON_TOLERANCE,
                    }
                  : testCase
              ),
              device
            );
          });
        }
      });

      const filters = subset
        ? EWA_FILTERS.filter(({ name }) =>
            ["default", "Lanczos", "custom ResampleFilter"].includes(name)
          )
        : EWA_FILTERS;
      const ewaCases = subset
        ? EWA_CASES.filter((testCase) => (testCase.size ?? 64) <= 256)
        : EWA_CASES;
      for (const testCase of ewaCases) {
        describe(testCase.name, () => {
          for (const filter of filters) {
            it(`should match CPU with ${filter.name} filter`, async () => {
              await expectEwaMatch(withEwa(testCase, filter), device);
            });
          }
        });
      }

      describe("heavy pixels (cooperative scan)", () => {
        for (const perspective of [false, true]) {
          const kind = perspective ? "Perspective (cost pass)" : "Affine";
          it(`should match CPU with an ellipse of 1.4 M source pixels: ${kind}`, async () => {
            await expectEwaMatch(
              costGuardCase("1.4 M", 300, perspective),
              device
            );
          });

          it(`should match CPU with an ellipse of 7.8 M source pixels: ${kind}`, async () => {
            await expectEwaMatch(
              costGuardCase("7.8 M", 700, perspective),
              device
            );
          });
        }
      });

      describe("virtual pixel methods", () => {
        const cases = subset ? [SAMPLING_CASES[2]] : SAMPLING_CASES;
        for (const baseCase of cases) {
          for (const method of EWA_VIRTUAL_PIXEL_METHODS) {
            const testCase = withEwa(withVirtualPixels(baseCase, method));
            it(`should match CPU: ${testCase.name}`, async () => {
              await expectEwaMatch(testCase, device);
            });
          }
        }
      });
    }
  );
}
