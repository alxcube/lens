// Session 4 benchmark core: heavy EWA pixels (cooperative scan), tiled
// output, source regions, and dispatches split by cost against single
// dispatches. Shared by bench/split.ts (Node.js) and
// bench/split.bench-browser.ts; see bench/README.md.
import {
  distort,
  type DistortionResult,
  type ImageDataLike,
  serviceContainer,
} from "../src";
import {
  type GpuRunLimits,
  type GpuRunStats,
  registerGpuBackend,
  registerGpuBackendWithOptions,
} from "../src/gpu/internal";
import { BENCH_CASES, type BenchCase, image, options, warp } from "./gpuBench";

/**
 * A split benchmark variant: a case, a size, and run limits.
 */
interface SplitVariant {
  label: string;
  benchCase: BenchCase;
  size: number;
  limits?: Partial<GpuRunLimits>;
  /** Run on CPU too (skipped where it takes minutes). */
  cpu?: boolean;
}

/**
 * Shepards with many control points (a 32 × 32 warp grid: 1024 points).
 */
const SHEPARDS_1024: BenchCase = {
  name: "Shepards, 1024 points",
  distortion: "Shepards",
  args: (s) => warp(s, 32, 32),
};

/**
 * One dispatch per pass (the cost split disabled).
 */
const SINGLE_DISPATCH = { dispatchCost: 2 ** 52 };

/**
 * The variants by group (BENCH_GROUPS).
 */
export const SPLIT_GROUPS: Record<string, SplitVariant[]> = {
  horizon: [256, 512, 1024, 2048].map((size) => ({
    label: `horizon ${size}²`,
    benchCase: BENCH_CASES["ewa-perspective-horizon"],
    size,
    cpu: size <= 1024,
  })),
  "heavy-threshold": [1024, 2048].flatMap((size) =>
    [2048, 8192, 32768, 65536].map((heavyPixelCost) => ({
      label: `horizon ${size}², heavy from ${heavyPixelCost} samples`,
      benchCase: BENCH_CASES["ewa-perspective-horizon"],
      size,
      limits: { heavyPixelCost },
    }))
  ),
  "horizon-single": [512, 1024].map((size) => ({
    label: `horizon ${size}², one invocation per pixel (no cooperative scan), one dispatch`,
    benchCase: BENCH_CASES["ewa-perspective-horizon"],
    size,
    limits: { heavyPixelCost: 2 ** 40, ...SINGLE_DISPATCH },
  })),
  tiles: [
    {
      label: "Affine 4096², one tile",
      benchCase: BENCH_CASES.affine,
      size: 4096,
    },
    {
      label: "Affine 4096², 16 MiB tiles (4)",
      benchCase: BENCH_CASES.affine,
      size: 4096,
      limits: { maxTileBytes: 16 * 1024 * 1024 },
    },
    {
      label: "Affine 4096², 4 MiB tiles (16)",
      benchCase: BENCH_CASES.affine,
      size: 4096,
      limits: { maxTileBytes: 4 * 1024 * 1024 },
    },
    {
      label: "Affine 4096², 32 MiB buffer limit (tiles + source regions)",
      benchCase: BENCH_CASES.affine,
      size: 4096,
      limits: { maxBufferBytes: 32 * 1024 * 1024 },
    },
    {
      label: "EWA Arc 4096², one tile",
      benchCase: BENCH_CASES["ewa-arc"],
      size: 4096,
    },
    {
      label: "EWA Arc 4096², 32 MiB buffer limit (tiles + source regions)",
      benchCase: BENCH_CASES["ewa-arc"],
      size: 4096,
      limits: { maxBufferBytes: 32 * 1024 * 1024 },
    },
  ],
  split: [
    {
      label: "EWA Arc 4096², split by cost",
      benchCase: BENCH_CASES["ewa-arc"],
      size: 4096,
    },
    {
      label: "EWA Arc 4096², one dispatch",
      benchCase: BENCH_CASES["ewa-arc"],
      size: 4096,
      limits: SINGLE_DISPATCH,
    },
    {
      label: "EWA Perspective 4096², split by cost",
      benchCase: BENCH_CASES["ewa-perspective"],
      size: 4096,
    },
    {
      label: "EWA Perspective 4096², one dispatch",
      benchCase: BENCH_CASES["ewa-perspective"],
      size: 4096,
      limits: SINGLE_DISPATCH,
    },
    {
      label: "Shepards 1024 points 2048², split by cost",
      benchCase: SHEPARDS_1024,
      size: 2048,
      cpu: true,
    },
    {
      label: "Shepards 1024 points 2048², one dispatch",
      benchCase: SHEPARDS_1024,
      size: 2048,
      limits: SINGLE_DISPATCH,
    },
  ],
};

/**
 * Markdown table header.
 */
export const SPLIT_HEADER =
  "| variant | CPU | GPU warm | tiles | dispatches | longest dispatch | heavy pixels (slices) | throughput (samples/ms) |\n" +
  "|---|---|---|---|---|---|---|---|";

/**
 * Formats milliseconds.
 *
 * @param v
 */
function ms(v: number): string {
  return v < 10 ? v.toFixed(2) : v.toFixed(0);
}

/**
 * Runs the variants of the groups, two warm runs each (the best is kept),
 * after one warm-up run that also measures the device's throughput.
 *
 * @param gpu
 * @param groups
 * @param log
 */
export async function runSplitBench(
  gpu: GPU,
  groups: string[],
  log: (line: string) => void
): Promise<void> {
  const now = () => performance.now();
  for (const group of groups) {
    const variants = SPLIT_GROUPS[group];
    if (!variants) {
      throw new Error(`Unknown group ${group}: ${Object.keys(SPLIT_GROUPS)}`);
    }
    log(`\n${group}\n\n${SPLIT_HEADER}`);
    for (const variant of variants) {
      let stats: GpuRunStats | undefined;
      registerGpuBackendWithOptions(serviceContainer, {
        limits: variant.limits,
        onRunStats: (s) => {
          stats = s;
        },
      });
      const { benchCase, size } = variant;
      const run = async (backend: "cpu" | "gpu") => {
        const input = image(size);
        const start = now();
        const result: DistortionResult<ImageDataLike> = await distort(
          input,
          benchCase.distortion,
          benchCase.args(size) as never,
          { ...options(benchCase, size), backend, gpu }
        );
        if (backend === "gpu" && result.backend !== "gpu") {
          throw new Error(`${variant.label}: ${result.fallbackReason}`);
        }
        return now() - start;
      };
      let cpu = NaN;
      if (variant.cpu) {
        cpu = await run("cpu");
      }
      await run("gpu");
      let best = Infinity;
      let bestStats: GpuRunStats | undefined;
      for (let i = 0; i < 2; i++) {
        const time = await run("gpu");
        if (time < best) {
          best = time;
          bestStats = stats;
        }
      }
      const s = bestStats as GpuRunStats;
      log(
        `| ${variant.label} | ${Number.isNaN(cpu) ? "–" : ms(cpu)} | ${ms(best)} | ${s.tiles} | ${s.dispatches} | ${ms(s.longestDispatchMs)} | ${s.heavyPixels ? `${s.heavyPixels} (${s.heavySlices})` : "–"} | ${Math.round(s.cost / Math.max(s.dispatchMs, 0.001))} |`
      );
    }
  }
  registerGpuBackend();
}
