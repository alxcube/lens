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
  pageOffsetNoBestFit: {
    id: "page-offset-no-bestfit",
    reason:
      "IM maps the virtual canvas back to image coordinates (s -= page) only when bestfit is in effect " +
      "(distort.c DistortImage(), `if ( bestfit && method != ArcDistortion )`). With -distort, or with a " +
      "distortion that has no best fit (Barrel, Polynomial, Bilinear), IM looks the source up at virtual " +
      "canvas coordinates, so a source page offset only moves the default centre, not the image. Lens " +
      "always applies imageViewportOffset to the lookup. Lens without the offset and with the centre " +
      "moved by it reproduces the IM output exactly; with the offset the images differ by that shift.",
    tolerance: { maxMismatchRatio: 0.8, maxChannelDiff: 255, minPsnr: 9 },
  },
  dePolarViewportOffset: {
    id: "depolar-viewport-offset",
    reason:
      "IM's DePolar ignores the destination virtual offset (distort.c DistortImage(), DePolarDistortion: " +
      "`d.x = ((double)i+0.5)*output_scaling*coeff[6]+coeff[4]`, i is the output column, not geometry.x+i), " +
      "so a distort:viewport offset only moves the output page. Lens reverse mappers get virtual-canvas " +
      "coordinates and don't know the output viewport, so DePolar maps the offset viewport. Lens with the " +
      "same viewport at +0+0 reproduces the IM pixels exactly; with the offset the images differ by that shift.",
    tolerance: { maxMismatchRatio: 0.8, maxChannelDiff: 255, minPsnr: 8 },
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
