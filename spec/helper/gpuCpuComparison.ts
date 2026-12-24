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
import { registerGpuBackend } from "../../src/gpu/internal";
import {
  gridFromMapping,
  gridWithValidity,
  lambertLike,
  shifted,
  warp64,
} from "./gridMappings";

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
   * Creates the source image (width, height). Default createGpuTestImage().
   */
  source?: (width: number, height: number) => ImageDataLike;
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

  /**
   * Discontinuous interpolation methods (see INTERPOLATION_COMPARISON): the
   * share of pixels that may differ. Default
   * GPU_TOLERANCE.nearestMaxDifferingPixels.
   */
  maxDifferingPixels?: number;

  /**
   * Sampling cases: tolerances that replace the defaults with periodic
   * virtual pixels (Tile, Mirror and the tile variants), where a source
   * coordinate far outside the image still picks a source pixel.
   */
  periodicTolerance?: Pick<
    GpuCase,
    "maxPixelsBeyondTolerance" | "maxDifferingPixels"
  >;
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
 * GridMapper cases (GPU_CASES): tables from fromMapper() (bicubic and
 * bilinear), with node validity (the anti-aliased band), with nodes
 * without a place (matte cells), at output coordinates around 10⁴, and a
 * map-like projection at 512 px.
 */
export const GRID_CASES: GpuCase[] = [
  {
    name: "GridMapper bicubic, fromMapper",
    distortion: gridFromMapping(warp64, { x: 0, y: 0, width: 64, height: 48 }),
  },
  {
    name: "GridMapper bilinear, fromMapper",
    distortion: gridFromMapping(
      warp64,
      { x: 0, y: 0, width: 64, height: 48 },
      { interpolation: "bilinear" }
    ),
  },
  {
    name: "GridMapper bicubic, node validity (anti-aliased band)",
    distortion: gridWithValidity(
      warp64,
      [-8, -8],
      8,
      11,
      9,
      "bicubic",
      (x, y) => 21 - Math.hypot(x - 30.3, y - 22.6)
    ),
    hasMatte: true,
  },
  {
    name: "GridMapper bilinear, node validity, viewport beyond the grid",
    distortion: gridWithValidity(
      warp64,
      [0, 0],
      8,
      7,
      5,
      "bilinear",
      (x, y) => 40 - x - y / 2
    ),
    options: { viewport: { x: -10, y: -10, width: 80, height: 60 } },
    hasMatte: true,
  },
  {
    name: "GridMapper bicubic, nodes without a place (matte cells)",
    distortion: gridWithValidity(
      warp64,
      [-8, -8],
      8,
      11,
      9,
      "bicubic",
      undefined,
      (x, y) => !(x >= 24 && x <= 40 && y >= 16)
    ),
    hasMatte: true,
  },
  {
    name: "GridMapper bicubic, viewport origin (12000, 9000)",
    distortion: gridFromMapping(shifted(warp64, 12000, 9000), {
      x: 12000,
      y: 9000,
      width: 64,
      height: 48,
    }),
    options: { viewport: { x: 12000, y: 9000, width: 64, height: 48 } },
  },
  {
    name: "GridMapper bicubic, map projection, 512 px",
    distortion: gridFromMapping(lambertLike, {
      x: 0,
      y: 0,
      width: 384,
      height: 288,
    }),
    options: { viewport: { x: 0, y: 0, width: 384, height: 288 } },
    size: 512,
  },
];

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
  // GridMapper.
  ...GRID_CASES,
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
  const source = (testCase.source ?? createGpuTestImage)(size, (size * 3) / 4);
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

/**
 * Background color of the sampling cases: semi-transparent and not in the
 * test image (Background, HorizontalTile, VerticalTile, Background
 * interpolation).
 */
export const GPU_TEST_BACKGROUND: Color = [20, 200, 90, 160];

/**
 * Mappers that sample well outside the source, for the interpolation and
 * virtual pixel comparisons: every virtual pixel tile around the source is
 * in view.
 */
export const SAMPLING_CASES: GpuCase[] = [
  {
    name: "SRT scale-down x0.3, rotated",
    distortion: "SRT",
    args: [0.3, 17],
  },
  {
    name: "AffineProjection, large translate, viewport beyond",
    distortion: "AffineProjection",
    // Coefficients off simple fractions: with 0.95, 0.1, … whole rows of
    // pixels map exactly onto pixel edges (u = -128.00000000000003 in f64),
    // where f32 and f64 round to different pixels.
    args: [0.9513, 0.1027, -0.1181, 1.0493, 87.37, -61.73],
    options: { viewport: { x: -40, y: -120, width: 220, height: 170 } },
  },
  {
    name: "Perspective with the horizon in view",
    distortion: "Perspective",
    // Control points off the grid: with the bottom corners fixed, a column
    // maps to u = 31.4999999 in f64 (an exact tie for Integer and Average).
    args: [
      0, 0, 26.3, 20.1, 63, 0, 37.2, 19.7, 0, 47, 0.4, 47.3, 63, 47, 62.8, 46.6,
    ],
    options: { viewport: { x: -40, y: -40, width: 150, height: 100 } },
    // Next to the horizon the source coordinates reach 10^4-10^6, where an
    // f32 ulp is 0.001 px or more and the perspective divide amplifies the
    // error: periodic virtual pixels wrap them onto unrelated pixels. Every
    // pixel beyond tolerance has |u| or |v| >= 1024 (measured: 33 of the 94
    // samples beyond 4096, none of the 6873 below 1024, Tile + Bilinear).
    periodicTolerance: {
      maxPixelsBeyondTolerance: 0.004,
      maxDifferingPixels: 0.002,
    },
  },
  {
    name: "Arc 60°, radii, viewport beyond",
    distortion: "Arc",
    args: [60, 10, 70, 25],
    options: { viewport: { x: -90, y: -90, width: 180, height: 120 } },
  },
  {
    name: "GridMapper bicubic, scale-down x2.3, viewport beyond",
    distortion: gridFromMapping((x, y) => warp64(x * 2.3 - 20, y * 2.3 - 15), {
      x: -30,
      y: -30,
      width: 120,
      height: 100,
    }),
    options: { viewport: { x: -30, y: -30, width: 120, height: 100 } },
  },
];

/**
 * How an interpolation method is compared:
 * * `"continuous"` (Bilinear, Catrom, Spline, Mesh): the result is
 *   continuous in the coordinates, so f32 changes a channel by at most
 *   GPU_TOLERANCE.bilinearMaxChannelDiff;
 * * `"discontinuous"` (Nearest, Integer, Average): it jumps where a
 *   coordinate crosses a pixel edge, so a few pixels whose f64 coordinate is
 *   within ~1e-5 of one differ completely, at most
 *   GPU_TOLERANCE.nearestMaxDifferingPixels of them; the others match
 *   exactly (integer arithmetic);
 * * `"stepped"` (Blend): jumps at pixel edges and at the fractions 0.25 /
 *   0.75 as discontinuous methods, and alpha-weighted division elsewhere, so
 *   the other pixels may differ by one level;
 * * `"exact"` (Background): no difference.
 */
export const INTERPOLATION_COMPARISON: ReadonlyMap<
  InterpolationMethod,
  "continuous" | "discontinuous" | "stepped" | "exact"
> = new Map([
  [InterpolationMethod.AVERAGE, "discontinuous"],
  [InterpolationMethod.AVERAGE_9, "discontinuous"],
  [InterpolationMethod.AVERAGE_16, "discontinuous"],
  [InterpolationMethod.BACKGROUND, "exact"],
  [InterpolationMethod.BILINEAR, "continuous"],
  [InterpolationMethod.BLEND, "stepped"],
  [InterpolationMethod.CATROM, "continuous"],
  [InterpolationMethod.INTEGER, "discontinuous"],
  [InterpolationMethod.MESH, "continuous"],
  [InterpolationMethod.NEAREST, "discontinuous"],
  [InterpolationMethod.SPLINE, "continuous"],
]);

/**
 * Virtual pixel methods every interpolation method is compared with.
 */
export const REPRESENTATIVE_VIRTUAL_PIXEL_METHODS: VirtualPixelMethod[] = [
  VirtualPixelMethod.EDGE,
  VirtualPixelMethod.TILE,
  VirtualPixelMethod.MIRROR,
  VirtualPixelMethod.BACKGROUND,
  VirtualPixelMethod.GRAY,
  VirtualPixelMethod.TRANSPARENT,
];

/**
 * Virtual pixel methods that map any coordinate onto a source pixel.
 */
export const PERIODIC_VIRTUAL_PIXEL_METHODS: VirtualPixelMethod[] = [
  VirtualPixelMethod.TILE,
  VirtualPixelMethod.MIRROR,
  VirtualPixelMethod.HORIZONTAL_TILE,
  VirtualPixelMethod.VERTICAL_TILE,
  VirtualPixelMethod.HORIZONTAL_TILE_EDGE,
  VirtualPixelMethod.VERTICAL_TILE_EDGE,
];

/**
 * Every virtual pixel method but Random (not comparable pixel by pixel).
 */
export const DETERMINISTIC_VIRTUAL_PIXEL_METHODS: VirtualPixelMethod[] = (
  Object.values(VirtualPixelMethod).filter(
    (value) => typeof value === "number"
  ) as VirtualPixelMethod[]
).filter((method) => method !== VirtualPixelMethod.RANDOM);

/**
 * A sampling case with given virtual pixel method and GPU_TEST_BACKGROUND.
 *
 * @param testCase
 * @param virtualPixelMethod
 */
export function withVirtualPixels(
  testCase: GpuCase,
  virtualPixelMethod: VirtualPixelMethod
): GpuCase {
  const periodic = PERIODIC_VIRTUAL_PIXEL_METHODS.includes(virtualPixelMethod);
  return {
    ...testCase,
    ...(periodic ? testCase.periodicTolerance : undefined),
    name: `${testCase.name}, ${VirtualPixelMethod[virtualPixelMethod]}`,
    options: {
      ...testCase.options,
      virtualPixelMethod,
      imageBackgroundColor: GPU_TEST_BACKGROUND,
    },
  };
}

/**
 * Checks a GPU vs CPU comparison against the tolerance of the interpolation
 * method (see INTERPOLATION_COMPARISON) and the case.
 *
 * @param result measureGpuCase() result.
 * @param testCase
 * @param interpolationMethod
 */
export function expectWithinInterpolationTolerance(
  result: Awaited<ReturnType<typeof measureGpuCase>>,
  testCase: GpuCase,
  interpolationMethod: InterpolationMethod
): void {
  const { gpu, diff, matte } = result;
  expect(gpu.fallbackReason).toBeUndefined();
  expect(gpu.backend).toBe("gpu");
  switch (INTERPOLATION_COMPARISON.get(interpolationMethod)) {
    case "exact":
      expect(diff.maxChannelDiff).toBe(0);
      break;
    case "continuous":
      expect(diff.pixelsBeyondTolerance).toBeLessThanOrEqual(
        testCase.maxPixelsBeyondTolerance ?? 0
      );
      break;
    case "stepped":
      expect(diff.pixelsBeyondTolerance).toBeLessThanOrEqual(
        testCase.maxDifferingPixels ?? GPU_TOLERANCE.nearestMaxDifferingPixels
      );
      break;
    default:
      expect(diff.differingPixels).toBeLessThanOrEqual(
        testCase.maxDifferingPixels ?? GPU_TOLERANCE.nearestMaxDifferingPixels
      );
  }
  expect(matte.interiorMismatched).toBe(0);
}

/**
 * Opaque test image whose pixels all differ: red and green hold the pixel
 * index, blue is 77. Tells which source pixel an output pixel came from.
 *
 * @param width
 * @param height At most 65536 pixels in all.
 */
export function createIndexedImage(
  width: number,
  height: number
): ImageDataLike {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let i = 0; i < width * height; i++) {
    data[i * 4] = i & 0xff;
    data[i * 4 + 1] = i >> 8;
    data[i * 4 + 2] = 77;
    data[i * 4 + 3] = 255;
  }
  return { width, height, data };
}

/**
 * Index of the source pixel an output pixel of createIndexedImage() came
 * from, or -1 if it isn't a source pixel.
 *
 * @param image
 * @param pixel Pixel index in image.
 * @param sourcePixels Pixel count of the source.
 */
export function sourceIndexOf(
  image: ImageDataLike,
  pixel: number,
  sourcePixels: number
): number {
  const i = pixel * 4;
  const index = image.data[i] + (image.data[i + 1] << 8);
  return image.data[i + 2] === 77 &&
    image.data[i + 3] === 255 &&
    index < sourcePixels
    ? index
    : -1;
}

/**
 * Pearson's chi-squared statistic of counts against a uniform distribution.
 *
 * @param counts
 */
export function chiSquaredUniform(counts: number[]): number {
  const total = counts.reduce((sum, count) => sum + count, 0);
  const expected = total / counts.length;
  return counts.reduce(
    (sum, count) => sum + (count - expected) ** 2 / expected,
    0
  );
}

/**
 * Runs Random virtual pixels with Integer interpolation on an output that
 * lies entirely outside a createIndexedImage() source, so every output
 * pixel is one random source pixel.
 *
 * @param backend
 * @param gpu
 */
export async function runRandomVirtualPixels(
  backend: "cpu" | "gpu",
  gpu?: GPU
) {
  const source = createIndexedImage(RANDOM_SOURCE[0], RANDOM_SOURCE[1]);
  return distort(
    new ImageDataAdapter(source),
    "AffineProjection",
    [1, 0, 0, 1, 1000, 700],
    {
      preferredResampler: "point",
      interpolationMethod: InterpolationMethod.INTEGER,
      virtualPixelMethod: VirtualPixelMethod.RANDOM,
      viewport: { x: 0, y: 0, width: 256, height: 256 },
      backend,
      gpu,
    }
  ) as Promise<DistortionResult<ImageDataLike>>;
}

/**
 * Source size of runRandomVirtualPixels().
 */
export const RANDOM_SOURCE = [64, 48] as const;

/**
 * Checks that every output pixel of runRandomVirtualPixels() is a source
 * pixel, that columns and rows are uniformly distributed (chi-squared below
 * the mean plus 8 standard deviations: a false failure is practically
 * impossible) and that pixels are drawn independently (neighbours rarely
 * equal).
 *
 * @param image
 */
export function expectRandomSourcePixels(image: ImageDataLike): void {
  const [width, height] = RANDOM_SOURCE;
  const columns = new Array(width).fill(0);
  const rows = new Array(height).fill(0);
  let notFromSource = 0;
  let equalNeighbours = 0;
  const pixels = image.width * image.height;
  let previous = -1;
  for (let pixel = 0; pixel < pixels; pixel++) {
    const index = sourceIndexOf(image, pixel, width * height);
    if (index < 0) {
      notFromSource++;
      continue;
    }
    columns[index % width]++;
    rows[Math.floor(index / width)]++;
    if (index === previous) {
      equalNeighbours++;
    }
    previous = index;
  }
  expect(notFromSource).toBe(0);
  const bound = (df: number) => df + 8 * Math.sqrt(2 * df);
  expect(chiSquaredUniform(columns)).toBeLessThan(bound(width - 1));
  expect(chiSquaredUniform(rows)).toBeLessThan(bound(height - 1));
  // Expected 1 / (width * height) = 0.03 %.
  expect(equalNeighbours / pixels).toBeLessThan(0.002);
}

/**
 * Defines specs comparing GPU and CPU output for every interpolation method
 * with REPRESENTATIVE_VIRTUAL_PIXEL_METHODS, every virtual pixel method with
 * Nearest and Bilinear, on SAMPLING_CASES, and the Random virtual pixel
 * checks. Skipped, with a message, when there is no GPU.
 *
 * Measured 2026-12-21, the worst of Dawn on an NVIDIA RTX 4070 (Vulkan) and
 * Dawn on lavapipe (Chrome 159's SwiftShader passes the browser subset with
 * the same tolerances):
 * * continuous methods (Bilinear, Catrom, Spline, Mesh): max 1, mean
 *   <= 0.0006, <= 0.23 % of pixels differ. Gray virtual pixels: max 1, but
 *   up to 38 % of pixels (Catrom; Spline 32 %, Mesh 7 %): a neighbourhood
 *   of gray virtual pixels interpolates to 127.5 plus rounding noise, which
 *   the CPU rounds to 127 or 128 by the sign of its f64 noise (its own
 *   output alternates) and the GPU by its f32 noise. An exact tie, not a
 *   precision loss;
 * * Blend: max 1, mean <= 0.0004, <= 0.13 % of pixels differ (alpha-weighted
 *   division), none by more than one level;
 * * discontinuous methods (Nearest, Integer, Average 4/9/16): <= 0.007 % of
 *   pixels differ (coordinates within ~1e-5 of a pixel edge); all other
 *   pixels match exactly, halves included (Average's sums, Gray's 127.5);
 * * Background interpolation: exact;
 * * Perspective with periodic virtual pixels: see SAMPLING_CASES. Max 120;
 *   continuous <= 0.29 %, Blend <= 0.12 % beyond one level, discontinuous
 *   <= 0.10 % differ, all in the horizon band.
 * The matte matches exactly everywhere.
 *
 * @param environment Name for the describe block.
 * @param gpu GPU object, or the reason there is none.
 * @param subset Run a subset (slow software rasterisers).
 */
export function describeGpuSamplingComparison(
  environment: string,
  gpu: { gpu: GPU; adapter: string } | { skipReason: string },
  subset = false
): void {
  describe.skipIf("skipReason" in gpu)(
    `GPU vs CPU interpolation and virtual pixels (${environment})`,
    () => {
      registerGpuBackend();
      const device = "gpu" in gpu ? gpu.gpu : (undefined as unknown as GPU);

      const cases = subset
        ? [SAMPLING_CASES[0], SAMPLING_CASES[2]]
        : SAMPLING_CASES;
      const methods = subset
        ? [
            InterpolationMethod.AVERAGE_9,
            InterpolationMethod.BLEND,
            InterpolationMethod.CATROM,
            InterpolationMethod.MESH,
            InterpolationMethod.SPLINE,
          ]
        : [...INTERPOLATION_COMPARISON.keys()];
      const virtualPixelMethods = subset
        ? [
            VirtualPixelMethod.TILE,
            VirtualPixelMethod.MIRROR,
            VirtualPixelMethod.GRAY,
          ]
        : REPRESENTATIVE_VIRTUAL_PIXEL_METHODS;

      for (const baseCase of cases) {
        describe(baseCase.name, () => {
          for (const virtualPixelMethod of virtualPixelMethods) {
            const testCase = withVirtualPixels(baseCase, virtualPixelMethod);
            for (const method of methods) {
              it(`should match CPU with ${InterpolationMethod[method]}, ${VirtualPixelMethod[virtualPixelMethod]}`, async () => {
                expectWithinInterpolationTolerance(
                  await measureGpuCase(testCase, method, device),
                  testCase,
                  method
                );
              });
            }
          }
          if (subset) {
            return;
          }
          for (const virtualPixelMethod of DETERMINISTIC_VIRTUAL_PIXEL_METHODS) {
            if (
              REPRESENTATIVE_VIRTUAL_PIXEL_METHODS.includes(virtualPixelMethod)
            ) {
              continue;
            }
            const testCase = withVirtualPixels(baseCase, virtualPixelMethod);
            for (const method of [
              InterpolationMethod.NEAREST,
              InterpolationMethod.BILINEAR,
            ]) {
              it(`should match CPU with ${InterpolationMethod[method]}, ${VirtualPixelMethod[virtualPixelMethod]}`, async () => {
                expectWithinInterpolationTolerance(
                  await measureGpuCase(testCase, method, device),
                  testCase,
                  method
                );
              });
            }
          }
        });
      }

      describe("Random virtual pixels", () => {
        it("should take every pixel from the source, uniformly and independently (CPU reference)", async () => {
          expectRandomSourcePixels(
            (await runRandomVirtualPixels("cpu")).image.getResource()
          );
        });

        it("should take every pixel from the source, uniformly and independently", async () => {
          const result = await runRandomVirtualPixels("gpu", device);
          expect(result.backend).toBe("gpu");
          expectRandomSourcePixels(result.image.getResource());
        });

        it("should draw a new sequence per run", async () => {
          const a = (await runRandomVirtualPixels("gpu", device)).image;
          const b = (await runRandomVirtualPixels("gpu", device)).image;
          const pixels = a.width * a.height;
          let equal = 0;
          for (let pixel = 0; pixel < pixels; pixel++) {
            const sourcePixels = RANDOM_SOURCE[0] * RANDOM_SOURCE[1];
            if (
              sourceIndexOf(a.getResource(), pixel, sourcePixels) ===
              sourceIndexOf(b.getResource(), pixel, sourcePixels)
            ) {
              equal++;
            }
          }
          expect(equal / pixels).toBeLessThan(0.002);
        });

        it("should match CPU where the source is sampled (Nearest)", async () => {
          const testCase: GpuCase = {
            ...withVirtualPixels(SAMPLING_CASES[0], VirtualPixelMethod.RANDOM),
            source: createIndexedImage,
          };
          const { cpu, gpu: result } = await measureGpuCase(
            testCase,
            InterpolationMethod.NEAREST,
            device
          );
          expect(result.backend).toBe("gpu");
          const cpuImage = cpu.image.getResource();
          const gpuImage = result.image.getResource();
          const viewport = cpu.image.getViewport();
          const size = testCase.size ?? 64;
          const sourcePixels = (size * size * 3) / 4;
          let inside = 0;
          let differing = 0;
          for (let y = 0; y < cpuImage.height; y++) {
            for (let x = 0; x < cpuImage.width; x++) {
              const [u, v] = cpu.distortion.reverseMap(
                x + viewport.x1 + 0.5,
                y + viewport.y1 + 0.5
              );
              const pixel = y * cpuImage.width + x;
              expect(sourceIndexOf(gpuImage, pixel, sourcePixels)).not.toBe(-1);
              if (
                Math.floor(u) >= 0 &&
                Math.floor(u) < size &&
                Math.floor(v) >= 0 &&
                Math.floor(v) < (size * 3) / 4
              ) {
                inside++;
                if (
                  sourceIndexOf(cpuImage, pixel, sourcePixels) !==
                  sourceIndexOf(gpuImage, pixel, sourcePixels)
                ) {
                  differing++;
                }
              }
            }
          }
          expect(inside).toBeGreaterThan(100);
          expect(differing / inside).toBeLessThanOrEqual(
            GPU_TOLERANCE.nearestMaxDifferingPixels
          );
        });
      });
    }
  );
}
