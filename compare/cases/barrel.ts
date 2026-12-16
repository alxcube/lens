import {
  Distortion,
  FilterName,
  InterpolationMethod,
  VirtualPixelMethod,
} from "../../src";
import { KNOWN_DEVIATIONS, imDistort, imViewport, resampling } from "./helpers";
import type { CompareCase } from "./types";

/**
 * Barrel and BarrelInverse distortion cases: every argument form (3, 4, 5, 6,
 * 8 and 10 arguments), the default centre with and without a source offset,
 * a custom centre on a pixel centre (r = 0), a non-square source (radius
 * normalised by the smaller side), a near-singular BarrelInverse polynomial,
 * EWA and interpolated lookup, source, best-fit (none: source viewport) and
 * user viewports.
 */
export const barrelCases: CompareCase[] = [
  ...(
    [
      ["Barrel", Distortion.BARREL, [0.2, 0, 0]],
      ["BarrelInverse", Distortion.BARREL_INVERSE, [0.2, 0, 0]],
    ] as const
  ).map(([name, distortion, args]): CompareCase => {
    const r = resampling({
      virtualPixel: VirtualPixelMethod.TRANSPARENT,
      filter: FilterName.ROBIDOUX,
    });
    return {
      id: `${name.toLowerCase()}-checker-3args-ewa`,
      description: `${name} [A, B, C] (D = 1 - A - B - C) on checkerboard, EWA Robidoux, source viewport`,
      source: "checker",
      lens: { distortion, args: [...args], options: r.lens },
      knownDeviations: r.knownDeviations,
      magick: [...r.magick, ...imDistort(name, [...args])],
    };
  }),
  (() => {
    // Separate X and Y coefficients on a non-square image (70x46: radius 23).
    const args = [0.1, -0.05, 0, 0.95, -0.15, 0.1, 0.05, 1];
    const r = resampling({
      virtualPixel: VirtualPixelMethod.MIRROR,
      interpolate: InterpolationMethod.CATROM,
    });
    return {
      id: "barrel-rose-8args-point",
      description:
        "Barrel [Ax Bx Cx Dx Ay By Cy Dy] on rose, interpolated lookup (Catrom), mirror virtual pixels, source viewport",
      source: "rose",
      lens: { distortion: Distortion.BARREL, args, options: r.lens },
      knownDeviations: r.knownDeviations,
      magick: [...r.magick, ...imDistort("Barrel", args)],
    };
  })(),
  (() => {
    // [A, B, C, D, X, Y]: the centre is on the pixel centre (40, 20), so r = 0
    // there (IM's special case: s = d, derivatives 1/D).
    const args = [0, 0.1, -0.2, 1.3, 40.5, 20.5];
    const r = resampling({
      virtualPixel: VirtualPixelMethod.TILE,
      filter: FilterName.LANCZOS,
    });
    return {
      id: "barrelinverse-rose-6args-centre-ewa",
      description:
        "BarrelInverse [A B C D X Y] on rose, centre on a pixel centre, EWA Lanczos, tile virtual pixels, source viewport",
      source: "rose",
      lens: { distortion: Distortion.BARREL_INVERSE, args, options: r.lens },
      knownDeviations: r.knownDeviations,
      magick: [...r.magick, ...imDistort("BarrelInverse", args)],
    };
  })(),
  (() => {
    // [A, B, C, X, Y]: centre on a pixel centre, D = 1 - A - B - C.
    const args = [-0.1, 0, 0.15, 63.5, 50.5];
    const r = resampling({
      virtualPixel: VirtualPixelMethod.EDGE,
      interpolate: InterpolationMethod.BILINEAR,
    });
    return {
      id: "barrel-checker-5args-point-bestfit",
      description:
        "Barrel [A B C X Y] on checkerboard, interpolated lookup (Bilinear), edge virtual pixels, +distort (no best fit: source viewport)",
      source: "checker",
      lens: {
        distortion: Distortion.BARREL,
        args,
        options: { ...r.lens, viewport: "bestFit" },
      },
      knownDeviations: r.knownDeviations,
      magick: [...r.magick, ...imDistort("Barrel", args, true)],
    };
  })(),
  (() => {
    // [A, B, C, D]: the default centre includes the source offset (IM page).
    // Without a viewport IM renders WxH+0+0, Lens keeps the source offset, so
    // both use the offset source area as the viewport. IM has no best fit for
    // Barrel, so it doesn't subtract the page offset from the lookup (see
    // KNOWN_DEVIATIONS.pageOffsetNoBestFit): its output equals Lens with no
    // offset and args [0.05, -0.1, 0.1, 1.05, 45, 28] (checked: max diff 0).
    const args = [0.05, -0.1, 0.1, 1.05];
    const r = resampling({
      virtualPixel: VirtualPixelMethod.TRANSPARENT,
      filter: FilterName.ROBIDOUX_SHARP,
    });
    return {
      id: "barrelinverse-rose-4args-offset-ewa",
      description:
        "BarrelInverse [A B C D] on rose with source offset +10+5 (IM -page), default centre, EWA RobidouxSharp, viewport over the source",
      source: "rose",
      lens: {
        distortion: Distortion.BARREL_INVERSE,
        args,
        options: {
          ...r.lens,
          imageViewportOffset: [10, 5],
          viewport: { x: 10, y: 5, width: 70, height: 46 },
        },
      },
      knownDeviations: [
        ...r.knownDeviations,
        KNOWN_DEVIATIONS.pageOffsetNoBestFit,
      ],
      magick: [
        "-repage",
        "+10+5",
        ...r.magick,
        ...imViewport(70, 46, 10, 5),
        ...imDistort("BarrelInverse", args),
      ],
    };
  })(),
  (() => {
    // All 10 arguments, off-centre, on a gradient with alpha.
    const args = [0.15, 0, -0.1, 0.95, -0.05, 0.1, 0, 0.9, 50, 70];
    const r = resampling({
      virtualPixel: VirtualPixelMethod.TRANSPARENT,
      filter: FilterName.ROBIDOUX,
    });
    return {
      id: "barrel-gradient-10args-ewa-viewport",
      description:
        "Barrel [Ax Bx Cx Dx Ay By Cy Dy X Y] on gradient with alpha, EWA Robidoux, user viewport with offset",
      source: "gradient",
      lens: {
        distortion: Distortion.BARREL,
        args,
        options: {
          ...r.lens,
          viewport: { x: -20, y: 10, width: 160, height: 140 },
        },
      },
      knownDeviations: r.knownDeviations,
      magick: [
        ...r.magick,
        ...imViewport(160, 140, -20, 10),
        ...imDistort("Barrel", args),
      ],
    };
  })(),
  (() => {
    // fx = 0.5*r^3 - 0.2 changes sign at r ~ 0.74: the divisor passes zero,
    // where IM bounds the reciprocal by 1/MagickEpsilon.
    const args = [0.5, 0, 0, -0.2];
    const r = resampling({
      virtualPixel: VirtualPixelMethod.BLACK,
      filter: FilterName.ROBIDOUX,
    });
    return {
      id: "barrelinverse-checker-singular-ewa",
      description:
        "BarrelInverse with a divisor that crosses zero (near-singular ring), EWA Robidoux, black virtual pixels",
      source: "checker",
      lens: { distortion: Distortion.BARREL_INVERSE, args, options: r.lens },
      knownDeviations: r.knownDeviations,
      magick: [...r.magick, ...imDistort("BarrelInverse", args)],
    };
  })(),
];
