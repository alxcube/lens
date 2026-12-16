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
  ewaFallbackInterpolation: {
    id: "ewa-fallback-interpolation",
    reason:
      "Where EWA has no usable weights (divisor <= MagickEpsilon, e.g. image edges where only the negative " +
      "filter lobe covers opaque pixels), both fall back to interpolation (resample.c:667), but with a " +
      "different default: IM uses the image's -interpolate setting, Bilinear by default (pixel.c:5576), Lens " +
      "uses its interpolationMethod option, Average by default (Bilinear isn't implemented). Affects a few " +
      "edge pixels. Verified: with a Bilinear fallback these cases match IM exactly.",
    tolerance: { maxMismatchRatio: 0.001, maxChannelDiff: 128, minPsnr: 44 },
  },
  supersampleHdri: {
    id: "supersample-hdri",
    reason:
      "IM Q16-HDRI doesn't clamp the EWA result (ClampToQuantum is a no-op in HDRI), so the 2x intermediate " +
      "image keeps filter overshoot (e.g. alpha 1.06) and -scale averages unclamped values. Lens stores the " +
      "intermediate image in 8 bits, clamped. Edge pixels of supersampled output differ by a few levels.",
    tolerance: { maxMismatchRatio: 0.001, maxChannelDiff: 9, minPsnr: 50 },
  },
  ewaBoxSupport: {
    id: "ewa-box-support",
    reason:
      "Box filter support: IM uses sqrt(2)/2 for cylindrical (EWA) Box (resize.c:1084), Lens uses 0.5, so " +
      "the EWA ellipse often contains no pixel centers and output pixels are lost or blocky.",
    tolerance: { maxMismatchRatio: 0.06, maxChannelDiff: 255, minPsnr: 23 },
  },
  tileEdgeVirtualPixels: {
    id: "tile-edge-virtual-pixels",
    reason:
      "HorizontalTileEdge / VerticalTileEdge: outside the image along the non-tiled axis Lens clamps both " +
      "coordinates (plain Edge), IM keeps tiling the other axis: x modulo width, y clamped (cache.c:3216).",
    tolerance: { maxMismatchRatio: 0.22, maxChannelDiff: 255, minPsnr: 18 },
  },
} satisfies Record<string, KnownDeviation>;

/**
 * Returns the effective tolerance of a case: the default, loosened by its
 * known deviations (unless `strict`), then the case's own override.
 *
 * @param compareCase
 * @param strict Ignore known deviations (COMPARE_STRICT=1).
 */
export function caseTolerance(
  compareCase: CompareCase,
  strict = false
): CompareTolerance {
  const tolerance = { ...DEFAULT_TOLERANCE };
  if (!strict) {
    for (const { tolerance: t } of compareCase.knownDeviations ?? []) {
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
  return { ...tolerance, ...compareCase.tolerance };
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
  [InterpolationMethod.INTEGER]: "Integer",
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
    if (resampling.filter === FilterName.BOX) {
      knownDeviations.push(KNOWN_DEVIATIONS.ewaBoxSupport);
    }
    lens.preferredResampler = "ewa";
    lens.filter = resampling.filter;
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
