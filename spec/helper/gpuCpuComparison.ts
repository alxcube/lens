import { describe, expect, it } from "vitest";
import {
  distort,
  type DistortionServiceOptions,
  ImageDataAdapter,
  type ImageDataLike,
  InterpolationMethod,
  type ReversePixelMapperFactoriesPoolKeyMap,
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
 * Per-channel difference of two equally sized images. Only alpha is compared
 * where both pixels are fully transparent.
 *
 * @param a
 * @param b
 */
export function compareImages(
  a: ImageDataLike,
  b: ImageDataLike
): { maxChannelDiff: number; differingPixels: number } {
  let maxChannelDiff = 0;
  let differingPixels = 0;
  for (let i = 0; i < a.data.length; i += 4) {
    let pixelDiff = 0;
    const transparent = a.data[i + 3] === 0 && b.data[i + 3] === 0;
    for (let c = transparent ? 3 : 0; c < 4; c++) {
      pixelDiff = Math.max(pixelDiff, Math.abs(a.data[i + c] - b.data[i + c]));
    }
    maxChannelDiff = Math.max(maxChannelDiff, pixelDiff);
    if (pixelDiff > 0) {
      differingPixels++;
    }
  }
  return {
    maxChannelDiff,
    differingPixels: differingPixels / (a.data.length / 4),
  };
}

/**
 * A distortion on the GPU path.
 */
interface GpuCase {
  name: string;
  distortion: keyof ReversePixelMapperFactoriesPoolKeyMap;
  args: number[];
  options?: DistortionServiceOptions;
  size?: number;
}

const CASES: GpuCase[] = [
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
];

/**
 * Defines specs comparing GPU and CPU output on the GPU path (Affine family,
 * point resampler, Nearest and Bilinear, Edge). Skipped, with a message, when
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
    const small = createGpuTestImage(64, 48);
    // Spec files are isolated, so registering in the global container
    // doesn't leak into other files.
    registerGpuBackend();

    const run = async (
      testCase: GpuCase,
      interpolationMethod: InterpolationMethod,
      backend: "cpu" | "gpu"
    ) => {
      const source = testCase.size
        ? createGpuTestImage(testCase.size, testCase.size)
        : small;
      const image = new ImageDataAdapter({
        width: source.width,
        height: source.height,
        data: source.data.slice(),
      });
      const result = await distort(image, testCase.distortion, testCase.args, {
        preferredResampler: "point",
        virtualPixelMethod: VirtualPixelMethod.EDGE,
        interpolationMethod,
        ...testCase.options,
        backend,
        gpu: "gpu" in gpu ? gpu.gpu : undefined,
      });
      return result;
    };

    for (const testCase of CASES) {
      describe(testCase.name, () => {
        it("should match CPU within tolerance with Bilinear interpolation", async () => {
          {
            const cpu = await run(
              testCase,
              InterpolationMethod.BILINEAR,
              "cpu"
            );
            const gpuResult = await run(
              testCase,
              InterpolationMethod.BILINEAR,
              "gpu"
            );
            expect(gpuResult.fallbackReason).toBeUndefined();
            expect(gpuResult.backend).toBe("gpu");
            expect(gpuResult.image.getViewport()).toEqual(
              cpu.image.getViewport()
            );
            const diff = compareImages(
              cpu.image.getResource() as ImageDataLike,
              gpuResult.image.getResource() as ImageDataLike
            );
            expect(diff.maxChannelDiff).toBeLessThanOrEqual(
              GPU_TOLERANCE.bilinearMaxChannelDiff
            );
          }
        });

        it("should match CPU within tolerance with Nearest interpolation", async () => {
          {
            const cpu = await run(testCase, InterpolationMethod.NEAREST, "cpu");
            const gpuResult = await run(
              testCase,
              InterpolationMethod.NEAREST,
              "gpu"
            );
            expect(gpuResult.backend).toBe("gpu");
            const diff = compareImages(
              cpu.image.getResource() as ImageDataLike,
              gpuResult.image.getResource() as ImageDataLike
            );
            expect(diff.differingPixels).toBeLessThanOrEqual(
              GPU_TOLERANCE.nearestMaxDifferingPixels
            );
          }
        });
      });
    }
  });
}
