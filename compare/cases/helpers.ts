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
  /**
   * Affects every EWA case.
   */
  ewaScanlines: {
    id: "ewa-scanlines",
    reason:
      "EWA scan skips the last scanline of the ellipse bounding parallelogram: Lens loops `v < v2`, IM `v <= v2` " +
      "(resample.c:583), and Lens uses a fractional scanline width `2 * uWidth + 1` where IM uses " +
      "`(ssize_t)(2 * Uwidth) + 1` (resample.c:571). The negative lobe below each pixel is lost, so edges miss " +
      "IM's ringing on one side (mostly horizontal edges). Verified: with both changed as in IM, 17 of the " +
      "EWA cases match IM exactly.",
    tolerance: { maxMismatchRatio: 0.001, maxChannelDiff: 24, minPsnr: 42 },
  },
  /**
   * Box cases only. Remove together with `ewaScanlines`.
   */
  ewaBoxScanlines: {
    id: "ewa-box-scanlines",
    reason:
      "Box-filter side of ewa-scanlines. The cylindrical Box support is sqrt(2)/2, so its EWA ellipse spans " +
      "only two or three scanlines and skipping the last one drops a large share of the pixels (whole pixels " +
      "differ, not just ringing). Verified: with the ewa-scanlines fix applied, the Box cases are left with " +
      "ewa-fallback-interpolation only (at most 0.21% mismatch, max diff 101, 42.7 dB).",
    tolerance: { maxMismatchRatio: 0.055, maxChannelDiff: 200, minPsnr: 24 },
  },
  /**
   * Box cases only (other filters always find pixels in the ellipse).
   */
  ewaFallbackInterpolation: {
    id: "ewa-fallback-interpolation",
    reason:
      "When the EWA ellipse holds no opaque pixel, IM and Lens both fall back to interpolation " +
      "(resample.c:667), but IM's default (Undefined) interpolation is Bilinear (pixel.c:5576) and Lens has no Bilinear " +
      "yet, so it uses Average. Only the small Box ellipse hits this, along the image edges with transparent " +
      "virtual pixels. Verified: with an alpha-weighted bilinear fallback, the Box cases match IM exactly.",
    tolerance: { maxMismatchRatio: 0.003, maxChannelDiff: 110, minPsnr: 41 },
  },
  tileEdgeVirtualPixels: {
    id: "tile-edge-virtual-pixels",
    reason:
      "HorizontalTileEdge / VerticalTileEdge: outside the image along the non-tiled axis Lens clamps both " +
      "coordinates (plain Edge), IM keeps tiling the other axis: x modulo width, y clamped (cache.c:3216).",
    tolerance: { maxMismatchRatio: 0.22, maxChannelDiff: 255, minPsnr: 18 },
  },
  perspectiveHorizon: {
    id: "perspective-horizon",
    reason:
      "The anti-aliased horizon band (EWA validity blending with the matte color) differs in a dashed " +
      "pattern along the horizon. Cause not analysed yet; may be partly ewa-scanlines.",
    tolerance: { maxMismatchRatio: 0.005, maxChannelDiff: 40, minPsnr: 42 },
  },
  polynomialOrder3Edges: {
    id: "polynomial-order3-edges",
    reason:
      "Polynomial order 3: isolated pixels on the outer edge of the distorted image differ (alpha up to " +
      "~60), where the EWA ellipse is large. Cause not analysed yet; re-check after ewa-scanlines is fixed.",
    tolerance: { maxMismatchRatio: 0.003, maxChannelDiff: 72, minPsnr: 33 },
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
    knownDeviations.push(KNOWN_DEVIATIONS.ewaScanlines);
    if (resampling.filter === FilterName.BOX) {
      knownDeviations.push(
        KNOWN_DEVIATIONS.ewaBoxScanlines,
        KNOWN_DEVIATIONS.ewaFallbackInterpolation
      );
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
