import {
  Distortion,
  Shepards,
  FilterName,
  InterpolationMethod,
  VirtualPixelMethod,
} from "../../src";
import { KNOWN_DEVIATIONS, imDistort, imViewport, resampling } from "./helpers";
import type { CompareCase } from "./types";

/**
 * IM -define for the Shepards power.
 *
 * @param power
 */
function imPower(power: number): string[] {
  return ["-define", `shepards:power=${power}`];
}

// 4 control points on the checkerboard (128x128): the corners of the inner
// square pulled apart, one of them on a pixel centre (weight cap of IM).
const FOUR_POINTS = [
  32, 32, 24.5, 24.5, 96, 32, 100, 28, 96, 96, 90, 104, 32, 96, 36, 92,
];

// 16 control points: a 4x4 grid over the checkerboard, every point moved by a
// different displacement (a swirl), all on pixel centres.
const SIXTEEN_POINTS = [16, 48, 80, 112].flatMap((y, j) =>
  [16, 48, 80, 112].flatMap((x, i) => {
    const angle = ((i + 4 * j) * Math.PI) / 8;
    return [
      x,
      y,
      x + 0.5 + Math.round(8 * Math.cos(angle)),
      y + 0.5 + Math.round(8 * Math.sin(angle)),
    ];
  })
);

/**
 * Shepards distortion cases: few and many control points, a single control
 * point (translation), the default and non-default powers (IM -define
 * shepards:power, Lens `new Shepards(points, power)`), EWA (identity derivatives) and
 * interpolated lookup, source, best-fit (none: source viewport) and user
 * viewports.
 */
export const shepardsCases: CompareCase[] = [
  (() => {
    const r = resampling({
      virtualPixel: VirtualPixelMethod.TRANSPARENT,
      filter: FilterName.ROBIDOUX,
    });
    return {
      id: "shepards-checker-4points-ewa",
      description:
        "Shepards with 4 control points (one on a pixel centre) on checkerboard, default power 2, EWA Robidoux (identity derivatives), source viewport",
      source: "checker",
      lens: {
        distortion: Distortion.SHEPARDS,
        args: FOUR_POINTS,
        options: r.lens,
      },
      knownDeviations: r.knownDeviations,
      magick: [...r.magick, ...imDistort("Shepards", FOUR_POINTS)],
    };
  })(),
  (() => {
    const r = resampling({
      virtualPixel: VirtualPixelMethod.MIRROR,
      interpolate: InterpolationMethod.CATROM,
    });
    return {
      id: "shepards-checker-16points-power3-point",
      description:
        "Shepards with 16 control points (4x4 grid, swirled) on checkerboard, power 3, interpolated lookup (Catrom), mirror virtual pixels",
      source: "checker",
      lens: {
        mapper: () => new Shepards(SIXTEEN_POINTS, 3),
        options: r.lens,
      },
      knownDeviations: r.knownDeviations,
      magick: [
        ...r.magick,
        ...imPower(3),
        ...imDistort("Shepards", SIXTEEN_POINTS),
      ],
    };
  })(),
  (() => {
    const r = resampling({
      virtualPixel: VirtualPixelMethod.EDGE,
      filter: FilterName.LANCZOS,
    });
    return {
      id: "shepards-checker-16points-ewa",
      description:
        "Shepards with 16 control points (4x4 grid, swirled) on checkerboard, default power, EWA Lanczos, edge virtual pixels",
      source: "checker",
      lens: {
        distortion: Distortion.SHEPARDS,
        args: SIXTEEN_POINTS,
        options: r.lens,
      },
      knownDeviations: r.knownDeviations,
      magick: [...r.magick, ...imDistort("Shepards", SIXTEEN_POINTS)],
    };
  })(),
  (() => {
    // A single control point is a translation by its displacement.
    const args = [20, 10, 26.3, 14.6];
    const r = resampling({
      virtualPixel: VirtualPixelMethod.TILE,
      interpolate: InterpolationMethod.BILINEAR,
    });
    return {
      id: "shepards-rose-1point-point",
      description:
        "Shepards with a single control point (translation) on rose, interpolated lookup (Bilinear), tile virtual pixels",
      source: "rose",
      lens: { distortion: Distortion.SHEPARDS, args, options: r.lens },
      knownDeviations: r.knownDeviations,
      magick: [...r.magick, ...imDistort("Shepards", args)],
    };
  })(),
  (() => {
    // Power 1 (IM coefficient 0.5: pow(d^2, 0.5)), +distort: no best fit
    // in IM, so the source viewport.
    const args = [...FOUR_POINTS, 64, 64, 60, 70];
    const r = resampling({
      virtualPixel: VirtualPixelMethod.TRANSPARENT,
      filter: FilterName.ROBIDOUX,
    });
    return {
      id: "shepards-gradient-5points-power1-ewa-bestfit",
      description:
        "Shepards with 5 control points on gradient with alpha, power 1, EWA Robidoux, +distort (no best fit: source viewport)",
      source: "gradient",
      lens: {
        mapper: () => new Shepards(args, 1),
        options: { ...r.lens, viewport: "bestFit" },
      },
      knownDeviations: r.knownDeviations,
      magick: [
        ...r.magick,
        ...imPower(1),
        ...imDistort("Shepards", args, true),
      ],
    };
  })(),
  (() => {
    const r = resampling({
      virtualPixel: VirtualPixelMethod.BLACK,
      interpolate: InterpolationMethod.NEAREST,
    });
    return {
      id: "shepards-checker-4points-power8-point-viewport",
      description:
        "Shepards with 4 control points on checkerboard, power 8, interpolated lookup (Nearest), black virtual pixels, user viewport with offset",
      source: "checker",
      lens: {
        mapper: () => new Shepards(FOUR_POINTS, 8),
        options: {
          ...r.lens,
          viewport: { x: -20, y: 10, width: 170, height: 140 },
        },
      },
      knownDeviations: r.knownDeviations,
      gpu: {
        knownDeviations: [KNOWN_DEVIATIONS.gpuNearestFlip],
        // The viewport puts output pixel centres exactly on control point
        // (24.5, 24.5) (x = 24.5 in rows 5-14, y = 24.5 in row 14), where
        // the mapping is u = x + 7.5 plus the other points' pull, ~3e-7 px
        // at power 8: below f32 resolution at u = 32 (3.8e-6), so f64 lands
        // just below the checker square edge and f32 on it. 34 px along that
        // edge pick the other square: 0.143-0.147 % pixelmatch, max 208
        // levels, PSNR 33.5-33.7 dB (NVIDIA / lavapipe). The CPU matches IM.
        tolerance: {
          maxMismatchRatio: 0.002,
          maxChannelDiff: 208,
          minPsnr: 33,
        },
      },
      magick: [
        ...r.magick,
        ...imPower(8),
        ...imViewport(170, 140, -20, 10),
        ...imDistort("Shepards", FOUR_POINTS),
      ],
    };
  })(),
];
