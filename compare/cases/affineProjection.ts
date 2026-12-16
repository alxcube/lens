import {
  Distortion,
  FilterName,
  InterpolationMethod,
  VirtualPixelMethod,
} from "../../src";
import {
  type DeterministicVirtualPixelMethod,
  KNOWN_DEVIATIONS,
  VIRTUAL_PIXEL_NAMES,
  imDistort,
  imViewport,
  resampling,
} from "./helpers";
import type { CompareCase } from "./types";

/**
 * Forward matrix [sx, ry, rx, sy, tx, ty] (IM argument order) that rotates by
 * `angle` degrees and scales by `scale` around (cx, cy).
 */
function rotateScale(
  angle: number,
  scale: number,
  cx: number,
  cy: number
): number[] {
  const rad = (angle * Math.PI) / 180;
  const c = Math.cos(rad) * scale;
  const s = Math.sin(rad) * scale;
  const round = (n: number) => Math.round(n * 1e6) / 1e6;
  return [c, s, -s, c, cx - c * cx + s * cy, cy - s * cx - c * cy].map(round);
}

// Rotation by 30 degrees and scale 0.8 around the center of the 70x46 rose.
const roseArgs = rotateScale(30, 0.8, 35, 23);

// Strong minification: EWA has to average many source pixels.
const minifyArgs = rotateScale(15, 0.35, 64, 64);

/**
 * Virtual pixel methods compared on the rose with a large viewport, so most
 * of the output comes from virtual pixels.
 */
const virtualPixelSweep: DeterministicVirtualPixelMethod[] = [
  VirtualPixelMethod.BACKGROUND,
  VirtualPixelMethod.EDGE,
  VirtualPixelMethod.MIRROR,
  VirtualPixelMethod.TILE,
  VirtualPixelMethod.TRANSPARENT,
  VirtualPixelMethod.BLACK,
  VirtualPixelMethod.GRAY,
  VirtualPixelMethod.WHITE,
  VirtualPixelMethod.HORIZONTAL_TILE,
  VirtualPixelMethod.VERTICAL_TILE,
  VirtualPixelMethod.HORIZONTAL_TILE_EDGE,
  VirtualPixelMethod.VERTICAL_TILE_EDGE,
];

/**
 * AffineProjection distortion cases.
 */
export const affineProjectionCases: CompareCase[] = [
  ...virtualPixelSweep.map((virtualPixel): CompareCase => {
    const r = resampling({
      virtualPixel,
      filter: FilterName.ROBIDOUX,
      // Visible color for the Background method (and the Background parts of
      // the HorizontalTile / VerticalTile methods).
      background: "#3366cc",
    });
    const name = VIRTUAL_PIXEL_NAMES[virtualPixel];
    const tileEdge =
      virtualPixel === VirtualPixelMethod.HORIZONTAL_TILE_EDGE ||
      virtualPixel === VirtualPixelMethod.VERTICAL_TILE_EDGE;
    return {
      id: `affineprojection-rose-vp-${name.toLowerCase()}`,
      description: `AffineProjection on rose, viewport 140x92-35-23, virtual pixel ${name}, background #3366cc`,
      source: "rose",
      lens: {
        distortion: Distortion.AFFINE_PROJECTION,
        args: roseArgs,
        options: {
          ...r.lens,
          viewport: { x: -35, y: -23, width: 140, height: 92 },
        },
      },
      knownDeviations: tileEdge
        ? [...r.knownDeviations, KNOWN_DEVIATIONS.tileEdgeVirtualPixels]
        : r.knownDeviations,
      magick: [
        ...r.magick,
        ...imViewport(140, 92, -35, -23),
        ...imDistort("AffineProjection", roseArgs),
      ],
    };
  }),
  (() => {
    const r = resampling({
      virtualPixel: VirtualPixelMethod.BLACK,
      interpolate: InterpolationMethod.INTEGER,
    });
    return {
      id: "affineprojection-rose-point-integer-bestfit",
      description:
        "AffineProjection on rose, interpolated lookup (Integer), best-fit viewport, black virtual pixels",
      source: "rose",
      lens: {
        distortion: Distortion.AFFINE_PROJECTION,
        args: roseArgs,
        options: { ...r.lens, viewport: "bestFit" },
      },
      knownDeviations: r.knownDeviations,
      magick: [...r.magick, ...imDistort("AffineProjection", roseArgs, true)],
    };
  })(),
  ...[FilterName.ROBIDOUX, FilterName.BOX].map((filter): CompareCase => {
    const r = resampling({
      virtualPixel: VirtualPixelMethod.TRANSPARENT,
      filter,
    });
    return {
      id: `affineprojection-gradient-minify-${filter.toLowerCase()}`,
      description: `AffineProjection scale 0.35 on gradient with alpha (strong minification), EWA ${filter}`,
      source: "gradient",
      lens: {
        distortion: Distortion.AFFINE_PROJECTION,
        args: minifyArgs,
        options: r.lens,
      },
      knownDeviations: r.knownDeviations,
      magick: [...r.magick, ...imDistort("AffineProjection", minifyArgs)],
    };
  }),
];
