import {
  type DistortionServiceOptions,
  FilterName,
  InterpolationMethod,
  VirtualPixelMethod,
} from "../../src";
import type { CompareCase, CompareTolerance, KnownDeviation } from "./types";

/**
 * Tolerance used when a case has no known deviations or overrides. Lens
 * computes in float and rounds to 8 bits like IM Q16-HDRI does, so only
 * off-by-one rounding is allowed. Interpolated lookup cases match exactly.
 */
export const DEFAULT_TOLERANCE: CompareTolerance = {
  maxMismatchRatio: 0.001,
  maxChannelDiff: 1,
  minPsnr: 50,
};

/**
 * Known Lens vs ImageMagick deviations (findings that aren't fixed yet).
 * References are to ImageMagick 7.1.2-38 sources.
 */
export const KNOWN_DEVIATIONS = {
  supersampleHdri: {
    id: "supersample-hdri",
    reason:
      "IM Q16-HDRI doesn't clamp the EWA result (ClampToQuantum is a no-op in HDRI), so the 2x intermediate " +
      "image keeps filter overshoot (e.g. alpha 1.06) and -scale averages unclamped values. Lens stores the " +
      "intermediate image in 8 bits, clamped. Edge pixels of supersampled output differ by a few levels.",
    tolerance: { maxMismatchRatio: 0.001, maxChannelDiff: 9, minPsnr: 50 },
  },

  // GPU run only (`npm run compare -- --backend gpu`, case.gpu.knownDeviations):
  // the GPU computes in f32, the CPU in f64. Measured on an NVIDIA RTX 4070
  // and on lavapipe (Mesa llvmpipe), both with Dawn; numbers are GPU vs IM.

  gpuNearestFlip: {
    id: "gpu-f32-nearest-flip",
    reason:
      "GPU only (f32). Where the mapped coordinate lies within f32 rounding of a source pixel edge (rational " +
      "coefficients put whole rows or columns exactly on it), Nearest picks the neighbouring source pixel. On a " +
      "smooth gradient that is a few levels: interpolate-nearest-affine-gradient-zoom-transparent, 2 px of " +
      "16384, max 2 levels, the CPU result equals IM.",
    tolerance: { maxMismatchRatio: 0.001, maxChannelDiff: 4, minPsnr: 50 },
  },
  gpuSincDivisor: {
    id: "gpu-sinc-small-divisor",
    reason:
      "GPU only (f32). The windowless Sinc / SincFast EWA filters have so much negative lobe mass that the " +
      "weight sum (divisor) is small: median 0.04-0.06 against 5-7 for Lanczos in the same cases, while single " +
      "weights reach 1. Dividing by it amplifies f32 summation error and LUT index flips (Q per pixel vs IM's " +
      "forward differences) by about 100x. Perspective checker: 9 px > 1 level (0.012-0.018 % pixelmatch), " +
      "max 101 (alpha), PSNR 50.2-50.8 dB; gradient minify: 13 px, max 7, PSNR 72 dB. Lanczos and the other " +
      "filters stay within 1 level.",
    tolerance: { maxMismatchRatio: 0.001, maxChannelDiff: 110, minPsnr: 50 },
  },
  gpuHorizon: {
    id: "gpu-f32-horizon",
    reason:
      "GPU only (f32). On a Perspective horizon the mapped coordinates and the EWA ellipse grow without bound: " +
      "which pixels reach the ellipse limit (average or background color instead of the scan), and which " +
      "tile pixel a huge coordinate wraps to, differ between f32 and f64. Only pixels on the horizon line " +
      "differ (same with Edge, Tile, Mirror and Background virtual pixels). " +
      "perspective-checker-horizon-band-supersample-4: 81 values > 1 level, all on the horizon line, max 17 " +
      "levels (one of the 16 subsamples), PSNR 49.4 dB (NVIDIA) / 50.7 dB (lavapipe), pixelmatch 0 %.",
    tolerance: { maxMismatchRatio: 0.001, maxChannelDiff: 20, minPsnr: 48 },
  },
} satisfies Record<string, KnownDeviation>;

/**
 * Known deviations of a case for the given backend: the CPU ones, plus the
 * GPU ones on GPU.
 *
 * @param compareCase
 * @param backend
 */
export function caseKnownDeviations(
  compareCase: CompareCase,
  backend: "cpu" | "gpu" = "cpu"
): KnownDeviation[] {
  return [
    ...(compareCase.knownDeviations ?? []),
    ...(backend === "gpu" ? (compareCase.gpu?.knownDeviations ?? []) : []),
  ];
}

/**
 * Returns the effective tolerance of a case: the default, loosened by its
 * known deviations (unless `strict`), then the case's own override. On GPU,
 * the GPU known deviations and the GPU override apply on top of these.
 *
 * @param compareCase
 * @param strict Ignore known deviations (COMPARE_STRICT=1).
 * @param backend Backend of the run.
 */
export function caseTolerance(
  compareCase: CompareCase,
  strict = false,
  backend: "cpu" | "gpu" = "cpu"
): CompareTolerance {
  const tolerance = { ...DEFAULT_TOLERANCE };
  if (!strict) {
    for (const { tolerance: t } of caseKnownDeviations(compareCase, backend)) {
      tolerance.maxMismatchRatio = Math.max(
        tolerance.maxMismatchRatio,
        t.maxMismatchRatio
      );
      tolerance.maxChannelDiff = Math.max(
        tolerance.maxChannelDiff,
        t.maxChannelDiff
      );
      tolerance.minPsnr = Math.min(tolerance.minPsnr, t.minPsnr);
    }
  }
  return {
    ...tolerance,
    ...compareCase.tolerance,
    ...(backend === "gpu" ? compareCase.gpu?.tolerance : {}),
  };
}

/**
 * Virtual pixel methods that are deterministic (Random is excluded), with
 * their ImageMagick names.
 */
export const VIRTUAL_PIXEL_NAMES = {
  [VirtualPixelMethod.BACKGROUND]: "Background",
  [VirtualPixelMethod.EDGE]: "Edge",
  [VirtualPixelMethod.MIRROR]: "Mirror",
  [VirtualPixelMethod.TILE]: "Tile",
  [VirtualPixelMethod.TRANSPARENT]: "Transparent",
  [VirtualPixelMethod.BLACK]: "Black",
  [VirtualPixelMethod.GRAY]: "Gray",
  [VirtualPixelMethod.WHITE]: "White",
  [VirtualPixelMethod.HORIZONTAL_TILE]: "HorizontalTile",
  [VirtualPixelMethod.VERTICAL_TILE]: "VerticalTile",
  [VirtualPixelMethod.HORIZONTAL_TILE_EDGE]: "HorizontalTileEdge",
  [VirtualPixelMethod.VERTICAL_TILE_EDGE]: "VerticalTileEdge",
} as const;

/**
 * Deterministic virtual pixel method.
 */
export type DeterministicVirtualPixelMethod = keyof typeof VIRTUAL_PIXEL_NAMES;

/**
 * Interpolation methods with their ImageMagick names.
 */
export const INTERPOLATION_NAMES = {
  [InterpolationMethod.AVERAGE]: "Average",
  [InterpolationMethod.AVERAGE_9]: "Average9",
  [InterpolationMethod.AVERAGE_16]: "Average16",
  [InterpolationMethod.BACKGROUND]: "Background",
  [InterpolationMethod.BILINEAR]: "Bilinear",
  [InterpolationMethod.BLEND]: "Blend",
  [InterpolationMethod.CATROM]: "Catrom",
  [InterpolationMethod.INTEGER]: "Integer",
  [InterpolationMethod.MESH]: "Mesh",
  [InterpolationMethod.NEAREST]: "Nearest",
  [InterpolationMethod.SPLINE]: "Spline",
} as const;

/**
 * Resampling settings shared by both sides of a case.
 */
export type Resampling = {
  /**
   * Virtual pixel method.
   */
  virtualPixel: DeterministicVirtualPixelMethod;

  /**
   * Background color (CSS hex) for both Lens imageBackgroundColor and IM
   * -background. Default: fully transparent ("none").
   */
  background?: string;
} & (
  | {
      /**
       * EWA resampling with this filter (IM: -filter <name>).
       */
      filter: FilterName;
    }
  | {
      /**
       * Interpolated lookup, no EWA (IM: -filter Point -interpolate <name>).
       */
      interpolate: keyof typeof INTERPOLATION_NAMES;
    }
);

/**
 * Builds Lens options and the ImageMagick settings for the given resampling,
 * so both sides of a case get the same, fully explicit settings.
 *
 * ImageMagick side: `-alpha set -background <bg> -mattecolor none
 * -virtual-pixel <vp>` followed by `-filter <f>` (EWA) or
 * `-filter Point -interpolate <i>` (interpolated lookup). Lens side: matching
 * matteColor, imageBackgroundColor, virtualPixelMethod and filter, or
 * preferredResampler "point" + interpolationMethod. knownDeviations lists
 * the deviations of the chosen resampler (spread it into the case).
 *
 * @param resampling
 */
export function resampling(resampling: Resampling): {
  lens: DistortionServiceOptions;
  magick: string[];
  knownDeviations: KnownDeviation[];
} {
  const background = resampling.background ?? "none";
  const lens: DistortionServiceOptions = {
    matteColor: [0, 0, 0, 0],
    imageBackgroundColor:
      resampling.background === undefined ? [0, 0, 0, 0] : background,
    virtualPixelMethod: resampling.virtualPixel,
  };
  const magick = [
    "-alpha",
    "set",
    "-background",
    background,
    "-mattecolor",
    "none",
    "-virtual-pixel",
    VIRTUAL_PIXEL_NAMES[resampling.virtualPixel],
  ];
  const knownDeviations: KnownDeviation[] = [];
  if ("filter" in resampling) {
    lens.preferredResampler = "ewa";
    lens.filter = resampling.filter;
    // Where EWA finds no usable weights, both fall back to interpolation
    // (resample.c:667): IM to its -interpolate setting, Bilinear by default
    // (pixel.c:5576). Set the same on the Lens side explicitly.
    lens.interpolationMethod = InterpolationMethod.BILINEAR;
    magick.push("-filter", resampling.filter);
  } else {
    lens.preferredResampler = "point";
    lens.interpolationMethod = resampling.interpolate;
    magick.push(
      "-filter",
      "Point",
      "-interpolate",
      INTERPOLATION_NAMES[resampling.interpolate]
    );
  }
  return { lens, magick, knownDeviations };
}

/**
 * ImageMagick distort operator. `bestFit` selects `+distort`.
 *
 * @param name
 * @param args
 * @param bestFit
 */
export function imDistort(
  name: string,
  args: number[],
  bestFit = false
): string[] {
  return [bestFit ? "+distort" : "-distort", name, args.join(" ")];
}

/**
 * ImageMagick viewport define: `-define distort:viewport=WxH+X+Y`.
 *
 * @param width
 * @param height
 * @param x
 * @param y
 */
export function imViewport(
  width: number,
  height: number,
  x: number,
  y: number
): string[] {
  const sign = (n: number) => (n < 0 ? `${n}` : `+${n}`);
  return ["-define", `distort:viewport=${width}x${height}${sign(x)}${sign(y)}`];
}
