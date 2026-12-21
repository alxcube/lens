import { describe, expect, it } from "vitest";
import {
  type Color,
  distort,
  type DistortionResult,
  type DistortionServiceOptions,
  ImageDataAdapter,
  type ImageDataLike,
  InterpolationMethod,
  type ReversePixelMapper,
  type ReversePixelMapperFactoriesPoolKeyMap,
  Shepards,
  VirtualPixelMethod,
} from "../../src";
import { registerGpuBackend } from "../../src/gpu";

/**
 * GPU vs CPU tolerance. Bilinear: f32 coordinates and weights on GPU against
 * f64 on CPU change a channel by at most one level. The color of a fully
 * transparent result is undefined (alpha-weighted, it comes from weights that
 * round to 0 or not) and isn't compared. Nearest: the rounded
 * coordinate can land on the other pixel when the f64 coordinate is within
 * ~1e-4 of a pixel edge, so a few pixels may differ completely; at most this
 * share of them.
 */
export const GPU_TOLERANCE = {
  bilinearMaxChannelDiff: 1,
  nearestMaxDifferingPixels: 0.001,
  matteBoundaryMismatched: 0.001,
} as const;

/**
 * Deterministic test image: gradients plus per-pixel noise (every
 * interpolation weight matters), a fully transparent block and a
 * semi-transparent stripe (alpha weighting).
 *
 * @param width
 * @param height
 */
export function createGpuTestImage(
  width: number,
  height: number
): ImageDataLike {
  const data = new Uint8ClampedArray(width * height * 4);
  let seed = 12345;
  const random = () => {
    seed = (seed * 1103515245 + 12345) >>> 0;
    return (seed >>> 16) & 0xff;
  };
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      data[i] = (x * 255) / width + random() / 4;
      data[i + 1] = (y * 255) / height + random() / 4;
      data[i + 2] = random();
      let alpha = 255;
      if (x > width / 4 && x < width / 2 && y > height / 4 && y < height / 2) {
        alpha = 0;
      } else if (y % 8 < 3) {
        alpha = random();
      }
      data[i + 3] = alpha;
    }
  }
  return { width, height, data };
}

/**
 * Per-channel difference of two equally sized images: the largest and mean
 * channel difference, and the share of pixels that differ at all and by more
 * than GPU_TOLERANCE.bilinearMaxChannelDiff. Only alpha is compared where both
 * pixels are fully transparent.
 *
 * @param a
 * @param b
 */
export function compareImages(
  a: ImageDataLike,
  b: ImageDataLike
): {
  maxChannelDiff: number;
  meanChannelDiff: number;
  differingPixels: number;
  pixelsBeyondTolerance: number;
} {
  let maxChannelDiff = 0;
  let sumChannelDiff = 0;
  let differingPixels = 0;
  let pixelsBeyondTolerance = 0;
  for (let i = 0; i < a.data.length; i += 4) {
    let pixelDiff = 0;
    const transparent = a.data[i + 3] === 0 && b.data[i + 3] === 0;
    for (let c = transparent ? 3 : 0; c < 4; c++) {
      const diff = Math.abs(a.data[i + c] - b.data[i + c]);
      sumChannelDiff += diff;
      pixelDiff = Math.max(pixelDiff, diff);
    }
    maxChannelDiff = Math.max(maxChannelDiff, pixelDiff);
    if (pixelDiff > 0) {
      differingPixels++;
    }
    if (pixelDiff > GPU_TOLERANCE.bilinearMaxChannelDiff) {
      pixelsBeyondTolerance++;
    }
  }
  return {
    maxChannelDiff,
    meanChannelDiff: sumChannelDiff / a.data.length,
    differingPixels: differingPixels / (a.data.length / 4),
    pixelsBeyondTolerance: pixelsBeyondTolerance / (a.data.length / 4),
  };
}

/**
 * Pixels set to the matte color by one backend and not by the other: the
 * share of all pixels, and of those not on the validity boundary (all eight
 * neighbours are matte on CPU too). Boundary pixels can flip where the
 * validity test (a discriminant's sign, a denominator) is decided by the
 * last bits, which differ between f32 and f64.
 *
 * @param cpu
 * @param gpu
 * @param matte
 */
export function compareMatte(
  cpu: ImageDataLike,
  gpu: ImageDataLike,
  matte: Color
): { mattePixels: number; mismatched: number; interiorMismatched: number } {
  const { width, height } = cpu;
  const isMatte = (image: ImageDataLike, x: number, y: number) => {
    const i = (y * width + x) * 4;
    return (
      image.data[i] === matte[0] &&
      image.data[i + 1] === matte[1] &&
      image.data[i + 2] === matte[2] &&
      image.data[i + 3] === matte[3]
    );
  };
  let mattePixels = 0;
  let mismatched = 0;
  let interiorMismatched = 0;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const cpuMatte = isMatte(cpu, x, y);
      if (cpuMatte) {
        mattePixels++;
      }
      if (cpuMatte === isMatte(gpu, x, y)) {
        continue;
      }
      mismatched++;
      let interior = true;
      for (let dy = -1; dy <= 1 && interior; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const nx = x + dx;
          const ny = y + dy;
          if (
            nx >= 0 &&
            ny >= 0 &&
            nx < width &&
            ny < height &&
            isMatte(cpu, nx, ny) !== cpuMatte
          ) {
            interior = false;
            break;
          }
        }
      }
      if (interior) {
        interiorMismatched++;
      }
    }
  }
  const count = width * height;
  return {
    mattePixels: mattePixels / count,
    mismatched: mismatched / count,
    interiorMismatched: interiorMismatched / count,
  };
}

/**
 * A distortion on the GPU path: by name and arguments, or a mapper instance
 * (created anew per run: best fit and the output viewport change it).
 * Tolerances default to GPU_TOLERANCE.
 */
export interface GpuCase {
  name: string;
  distortion:
    keyof ReversePixelMapperFactoriesPoolKeyMap | (() => ReversePixelMapper);
  args?: number[];
  options?: DistortionServiceOptions;
  size?: number;
  /**
   * Bilinear: the share of pixels that may differ by more than
   * GPU_TOLERANCE.bilinearMaxChannelDiff (a validity test decided by the last
   * bits). Default 0.
   */
  maxPixelsBeyondTolerance?: number;
  /**
   * The case has pixels outside validity: some must be matte.
   */
  hasMatte?: boolean;
}

/**
 * Matte color of the comparison runs: opaque, not in the test image, so
 * matte pixels are recognisable.
 */
export const GPU_TEST_MATTE: Color = [255, 0, 255, 255];

/**
 * Control points [u, v, x, y] for a smooth non-linear warp of the source
 * (size × size·3/4) on a grid of `columns` × `rows` points.
 *
 * @param size
 * @param columns
 * @param rows
 */
function warpControlPoints(
  size: number,
  columns: number,
  rows: number
): number[] {
  const width = size;
  const height = (size * 3) / 4;
  const points: number[] = [];
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < columns; i++) {
      const u = (i * (width - 1)) / (columns - 1);
      const v = (j * (height - 1)) / (rows - 1);
      const nu = u / width;
      const nv = v / height;
      points.push(
        u,
        v,
        u + width * 0.08 * Math.sin(nv * 3 + nu) + width * 0.05 * nu * nu,
        v + height * 0.06 * Math.cos(nu * 4) - height * 0.04 * nu * nv
      );
    }
  }
  return points;
}

/**
 * Comparison cases. Measured 2026-12-21, the worst of Dawn on an NVIDIA RTX
 * 4070 (Vulkan), Dawn on lavapipe and Chrome 159's SwiftShader (they agree
 * closely). Bilinear: max / mean channel difference, share of pixels that
 * differ; Nearest: share of pixels that differ. Matte: no mismatch unless
 * noted.
 * * Affine family: max 1, mean <= 0.0005, <= 0.20 %; Nearest <= 0.09 %.
 * * Perspective (horizon cases included): max 1, mean <= 0.0003,
 *   <= 0.11 %; Nearest <= 0.001 %. Matte and the anti-aliased horizon band
 *   match exactly.
 * * BilinearForward / BilinearReverse: max 1, mean <= 0.0001, <= 0.033 %;
 *   Nearest <= 0.003 %. The folded quad has one pixel on the fold (the
 *   discriminant is exactly 0 in f64) that is matte on CPU only. With the
 *   textbook root (-b + sqrt(d)) / c9 instead of the stable form, the nearly
 *   affine case differs by up to 33 levels on 85 % of pixels.
 * * Polynomial: orders 1-3 max 1, mean <= 0.0001; order 5 at 512 px max 1,
 *   mean 0.0004, 0.16 %; order 5 at 2048 px max 1, mean 0.0023, 0.90 %,
 *   Nearest 0.006 % (without the normalised coefficients: max 2, mean
 *   0.0048, 1.9 %).
 * * Arc: max 1, mean <= 0.0013, <= 0.53 %; Nearest <= 0.001 %.
 * * Polar: max 1, mean <= 0.0019, <= 0.75 %; Nearest <= 0.001 %.
 * * DePolar: max 1, mean <= 0.0005, <= 0.17 %; Nearest <= 0.004 %. With
 *   WGSL's built-in sin() / cos(), SwiftShader gives max 151 and 50 % of
 *   pixels at 512 px; hence lens_sincos().
 * * Cylinder2Plane / Plane2Cylinder: max 1, mean <= 0.0005, <= 0.21 %.
 * * Barrel / BarrelInverse: max 1, mean <= 0.0002, <= 0.065 %.
 * * Shepards: max 1, mean <= 0.0003, <= 0.11 %; Nearest <= 0.002 %.
 */
export const GPU_CASES: GpuCase[] = [
  // Affine family (session 0).
  { name: "identity", distortion: "SRT", args: [0] },
  {
    name: "rotation with scale, best fit",
    distortion: "SRT",
    args: [1.3, 33],
    options: { viewport: "bestFit" },
  },
  {
    name: "Affine by control points",
    distortion: "Affine",
    args: [0, 0, 5, 3, 63, 0, 60, 10, 0, 47, 8, 40],
  },
  {
    name: "AffineProjection, user viewport beyond the source (Edge)",
    distortion: "AffineProjection",
    args: [0.9, 0.2, -10, -0.15, 1.1, 5],
    options: { viewport: { x: -20, y: -15, width: 110, height: 80 } },
  },
  {
    name: "upscale x3.7",
    distortion: "SRT",
    args: [3.7, 0],
    options: { viewport: "bestFit" },
  },
  {
    name: "downscale x0.3 with rotation",
    distortion: "SRT",
    args: [0.3, -71],
    options: { viewport: "bestFit" },
  },
  {
    name: "image viewport offset, best fit",
    distortion: "SRT",
    args: [1, 20],
    options: { viewport: "bestFit", imageViewportOffset: [7, -4] },
  },
  {
    name: "512 px rotation, best fit",
    distortion: "SRT",
    args: [1.1, 17],
    options: { viewport: "bestFit" },
    size: 512,
  },
  {
    name: "RigidAffine",
    distortion: "RigidAffine",
    args: [10, 10, 15, 12, 50, 40, 52, 47],
  },
  // Perspective.
  {
    name: "Perspective by control points, best fit",
    distortion: "Perspective",
    args: [0, 0, 5, 3, 63, 0, 58, 8, 0, 47, 3, 44, 63, 47, 60, 40],
    options: { viewport: "bestFit" },
  },
  {
    name: "Perspective with the horizon in view (matte, anti-aliased band)",
    distortion: "Perspective",
    args: [0, 0, 26, 20, 63, 0, 37, 20, 0, 47, 0, 47, 63, 47, 63, 47],
    options: { viewport: { x: -40, y: -40, width: 150, height: 100 } },
    hasMatte: true,
  },
  {
    name: "PerspectiveProjection, 512 px, horizon in view",
    distortion: "PerspectiveProjection",
    args: [1.2, 0.3, -20, 0.1, 1.1, 10, 0.0012, 0.0021],
    options: { viewport: { x: -300, y: -300, width: 1100, height: 900 } },
    size: 512,
    hasMatte: true,
  },
  // Bilinear.
  {
    name: "BilinearForward by control points",
    distortion: "BilinearForward",
    args: [0, 0, 5, 3, 63, 0, 58, 8, 0, 47, 3, 44, 63, 47, 60, 40],
  },
  {
    name: "BilinearForward folded quad, viewport beyond (matte)",
    distortion: "BilinearForward",
    args: [0, 0, 10, 0, 63, 0, 53, 10, 0, 47, 0, 40, 63, 47, 63, 30],
    options: { viewport: { x: -60, y: -60, width: 190, height: 170 } },
    hasMatte: true,
    // One pixel on the fold, where the discriminant is exactly 0 in f64:
    // matte on CPU, colored on GPU.
    maxPixelsBeyondTolerance: 0.0001,
  },
  {
    name: "BilinearForward nearly affine (tiny quadratic term)",
    distortion: "BilinearForward",
    args: [0, 0, 2, 1, 63, 0, 65, 2, 0, 47, 1, 49, 63, 47, 64.001, 50],
  },
  {
    name: "BilinearReverse by control points",
    distortion: "BilinearReverse",
    args: [0, 0, 5, 3, 63, 0, 58, 8, 0, 47, 3, 44, 63, 47, 60, 40],
  },
  // Polynomial.
  {
    name: "Polynomial order 1",
    distortion: "Polynomial",
    args: [1, ...warpControlPoints(64, 4, 3)],
  },
  {
    name: "Polynomial order 2",
    distortion: "Polynomial",
    args: [2, ...warpControlPoints(64, 4, 3)],
  },
  {
    name: "Polynomial order 3",
    distortion: "Polynomial",
    args: [3, ...warpControlPoints(64, 5, 4)],
  },
  {
    name: "Polynomial order 5, 512 px",
    distortion: "Polynomial",
    args: [5, ...warpControlPoints(512, 7, 6)],
    size: 512,
  },
  {
    name: "Polynomial order 5, 2048 px, off-centre viewport",
    distortion: "Polynomial",
    args: [5, ...warpControlPoints(2048, 7, 6)],
    options: { viewport: { x: 1000, y: 700, width: 1100, height: 900 } },
    size: 2048,
  },
  // Arc and polar.
  { name: "Arc 60°", distortion: "Arc", args: [60] },
  { name: "Arc 360°", distortion: "Arc", args: [360] },
  {
    name: "Arc 270° rotated, radii",
    distortion: "Arc",
    args: [270, 45, 70, 20],
  },
  { name: "Arc 360°, 512 px", distortion: "Arc", args: [360], size: 512 },
  { name: "Polar", distortion: "Polar", args: [0] },
  {
    name: "Polar, radii and angles, best fit",
    distortion: "Polar",
    args: [40, 5, 30, 20, -150, 150],
    options: { viewport: "bestFit" },
  },
  { name: "Polar, 512 px", distortion: "Polar", args: [0], size: 512 },
  { name: "DePolar", distortion: "DePolar", args: [0] },
  {
    name: "DePolar, radii and angles, best fit",
    distortion: "DePolar",
    args: [40, 5, 30, 20, -150, 150],
    options: { viewport: "bestFit" },
  },
  { name: "DePolar, 512 px", distortion: "DePolar", args: [0], size: 512 },
  // Cylinder.
  {
    name: "Cylinder2Plane 90°, best fit",
    distortion: "Cylinder2Plane",
    args: [90],
    options: { viewport: "bestFit" },
  },
  {
    name: "Plane2Cylinder 120°, best fit",
    distortion: "Plane2Cylinder",
    args: [120],
    options: { viewport: "bestFit" },
  },
  {
    name: "Plane2Cylinder 150°, viewport beyond the horizon (matte)",
    distortion: "Plane2Cylinder",
    args: [150],
    options: { viewport: { x: -80, y: -10, width: 220, height: 70 } },
    hasMatte: true,
  },
  // Barrel.
  { name: "Barrel", distortion: "Barrel", args: [0.2, 0, 0] },
  {
    name: "Barrel, all coefficients and centre",
    distortion: "Barrel",
    args: [0.1, -0.2, 0.05, 1.1, 30, 20],
  },
  {
    name: "Barrel, per axis",
    distortion: "Barrel",
    args: [0.1, 0, 0, 1, 0, 0.1, 0, 1],
  },
  { name: "BarrelInverse", distortion: "BarrelInverse", args: [0.2, 0, 0] },
  // Shepards.
  {
    name: "Shepards, 4 points",
    distortion: "Shepards",
    args: [10, 10, 15, 12, 50, 40, 45, 35, 30, 5, 30, 10, 20, 40, 25, 38],
  },
  {
    name: "Shepards, 42 points, power 3",
    distortion: () => new Shepards(warpControlPoints(64, 7, 6), 3),
  },
  {
    name: "Shepards, 30 points, 512 px",
    distortion: "Shepards",
    args: warpControlPoints(512, 6, 5),
    size: 512,
  },
];

/**
 * Runs a case on given backend.
 *
 * @param testCase
 * @param interpolationMethod
 * @param backend
 * @param gpu
 */
export async function runGpuCase(
  testCase: GpuCase,
  interpolationMethod: InterpolationMethod,
  backend: "cpu" | "gpu",
  gpu?: GPU
): Promise<DistortionResult<ImageDataLike>> {
  const size = testCase.size ?? 64;
  const source = createGpuTestImage(size, (size * 3) / 4);
  const image = new ImageDataAdapter(source);
  const options: DistortionServiceOptions = {
    preferredResampler: "point",
    virtualPixelMethod: VirtualPixelMethod.EDGE,
    interpolationMethod,
    matteColor: GPU_TEST_MATTE,
    ...testCase.options,
    backend,
    gpu,
  };
  const { distortion } = testCase;
  if (typeof distortion === "function") {
    return distort(image, distortion(), options);
  }
  return distort(image, distortion, testCase.args as never, options) as Promise<
    DistortionResult<ImageDataLike>
  >;
}

/**
 * Runs a case on CPU and GPU and compares the results.
 *
 * @param testCase
 * @param interpolationMethod
 * @param gpu
 */
export async function measureGpuCase(
  testCase: GpuCase,
  interpolationMethod: InterpolationMethod,
  gpu: GPU
) {
  const cpu = await runGpuCase(testCase, interpolationMethod, "cpu");
  const gpuResult = await runGpuCase(testCase, interpolationMethod, "gpu", gpu);
  const cpuImage = cpu.image.getResource();
  const gpuImage = gpuResult.image.getResource();
  return {
    cpu,
    gpu: gpuResult,
    diff: compareImages(cpuImage, gpuImage),
    matte: compareMatte(cpuImage, gpuImage, GPU_TEST_MATTE),
  };
}

/**
 * Defines specs comparing GPU and CPU output for every built-in mapper (point
 * resampler, Nearest and Bilinear, Edge). Skipped, with a message, when
 * getGpu() gives no GPU.
 *
 * @param environment Name for the describe block.
 * @param gpu GPU object, or the reason there is none.
 */
export function describeGpuCpuComparison(
  environment: string,
  gpu: { gpu: GPU; adapter: string } | { skipReason: string }
): void {
  // Runs, so its console output is shown (it isn't for skipped suites).
  it(`GPU adapter (${environment})`, (context) => {
    if ("skipReason" in gpu) {
      console.warn(`GPU specs (${environment}) skipped: ${gpu.skipReason}`);
      context.skip(gpu.skipReason);
    } else {
      console.info(`GPU specs (${environment}) run on: ${gpu.adapter}`);
    }
  });

  describe.skipIf("skipReason" in gpu)(`GPU vs CPU (${environment})`, () => {
    // Spec files are isolated, so registering in the global container
    // doesn't leak into other files.
    registerGpuBackend();
    const device = "gpu" in gpu ? gpu.gpu : (undefined as unknown as GPU);

    for (const testCase of GPU_CASES) {
      describe(testCase.name, () => {
        it("should match CPU within tolerance with Bilinear interpolation", async () => {
          const {
            cpu,
            gpu: result,
            diff,
            matte,
          } = await measureGpuCase(
            testCase,
            InterpolationMethod.BILINEAR,
            device
          );
          expect(result.fallbackReason).toBeUndefined();
          expect(result.backend).toBe("gpu");
          expect(result.image.getViewport()).toEqual(cpu.image.getViewport());
          expect(diff.pixelsBeyondTolerance).toBeLessThanOrEqual(
            testCase.maxPixelsBeyondTolerance ?? 0
          );
          expect(matte.interiorMismatched).toBe(0);
          expect(matte.mismatched).toBeLessThanOrEqual(
            GPU_TOLERANCE.matteBoundaryMismatched
          );
          if (testCase.hasMatte) {
            expect(matte.mattePixels).toBeGreaterThan(0.01);
          }
        });

        it("should match CPU within tolerance with Nearest interpolation", async () => {
          const {
            gpu: result,
            diff,
            matte,
          } = await measureGpuCase(
            testCase,
            InterpolationMethod.NEAREST,
            device
          );
          expect(result.backend).toBe("gpu");
          expect(diff.differingPixels).toBeLessThanOrEqual(
            GPU_TOLERANCE.nearestMaxDifferingPixels
          );
          expect(matte.interiorMismatched).toBe(0);
        });
      });
    }
  });
}
