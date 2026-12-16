import {
  Distortion,
  FilterName,
  InterpolationMethod,
  VirtualPixelMethod,
} from "../../src";
import { imDistort, imViewport, resampling } from "./helpers";
import type { CompareCase } from "./types";

// IM Usage docs (distorts/#bilinear) control points for a 128 px image.
// prettier-ignore
const docsArgs = [
  0, 0,       26, 0,
  128, 0,     114, 23,
  128, 128,   128, 100,
  0, 128,     0, 123,
];

// Source corners moved so the bilinear forward mapping has no solution in
// the top-left corner of the viewport (negative discriminant).
// prettier-ignore
const cornerArgs = [
  0, 0,       20, 30,
  128, 0,     110, 0,
  128, 128,   128, 128,
  0, 128,     0, 90,
];

// The quadrilateral folds over itself: the bottom edge is reversed, so the
// forward mapping has no solution on one side of the fold.
// prettier-ignore
const foldArgs = [
  0, 0,       10, 10,
  128, 0,     118, 10,
  128, 128,   30, 118,
  0, 128,     98, 128,
];

// Rose (70x46) corners to an irregular quadrilateral.
// prettier-ignore
const roseArgs = [
  0, 0,     5, 3,
  70, 0,    62, 8,
  70, 46,   66, 40,
  0, 46,    2, 44,
];

// Three control points: ImageMagick falls back to Affine.
// prettier-ignore
const threePointArgs = [
  0, 0,     10, 5,
  70, 0,    75, 20,
  0, 46,    0, 50,
];

/** Visible matte color for cases with invalid pixels. */
const MATTE = "#ff0000";

/**
 * BilinearForward and BilinearReverse distortion cases.
 */
export const bilinearCases: CompareCase[] = [
  ...(["BilinearForward", "BilinearReverse"] as const).map(
    (name): CompareCase => {
      const r = resampling({
        virtualPixel: VirtualPixelMethod.TRANSPARENT,
        filter: FilterName.ROBIDOUX,
      });
      return {
        id: `${name.toLowerCase()}-checker-docs-ewa`,
        description: `${name}, IM docs control points on checkerboard, EWA Robidoux, source viewport`,
        source: "checker",
        lens: {
          distortion:
            name === "BilinearForward"
              ? Distortion.BILINEAR_FORWARD
              : Distortion.BILINEAR_REVERSE,
          args: docsArgs,
          options: r.lens,
        },
        knownDeviations: r.knownDeviations,
        magick: [...r.magick, ...imDistort(name, docsArgs)],
      };
    }
  ),
  (() => {
    const r = resampling({
      virtualPixel: VirtualPixelMethod.TRANSPARENT,
      filter: FilterName.LANCZOS,
    });
    return {
      id: "bilinearforward-checker-invalid-ewa-viewport",
      description:
        "BilinearForward with an invalid (no solution) region, EWA Lanczos, red matte, user viewport",
      source: "checker",
      lens: {
        distortion: Distortion.BILINEAR_FORWARD,
        args: cornerArgs,
        options: {
          ...r.lens,
          matteColor: MATTE,
          viewport: { x: -32, y: -32, width: 192, height: 192 },
        },
      },
      knownDeviations: r.knownDeviations,
      magick: [
        ...r.magick,
        "-mattecolor",
        MATTE,
        ...imViewport(192, 192, -32, -32),
        ...imDistort("BilinearForward", cornerArgs),
      ],
    };
  })(),
  (() => {
    const r = resampling({
      virtualPixel: VirtualPixelMethod.EDGE,
      interpolate: InterpolationMethod.BILINEAR,
    });
    return {
      id: "bilinearforward-checker-fold-point-bestfit",
      description:
        "BilinearForward, folded quadrilateral with invalid region, interpolated lookup (Bilinear), red matte, +distort (no best fit: source viewport)",
      source: "checker",
      lens: {
        distortion: Distortion.BILINEAR_FORWARD,
        args: foldArgs,
        options: { ...r.lens, matteColor: MATTE, viewport: "bestFit" },
      },
      knownDeviations: r.knownDeviations,
      magick: [
        ...r.magick,
        "-mattecolor",
        MATTE,
        ...imDistort("BilinearForward", foldArgs, true),
      ],
    };
  })(),
  (() => {
    const r = resampling({
      virtualPixel: VirtualPixelMethod.MIRROR,
      interpolate: InterpolationMethod.CATROM,
    });
    return {
      id: "bilinearreverse-rose-point-bestfit",
      description:
        "BilinearReverse on rose, interpolated lookup (Catrom), mirror virtual pixels, +distort (no best fit: source viewport)",
      source: "rose",
      lens: {
        distortion: Distortion.BILINEAR_REVERSE,
        args: roseArgs,
        options: { ...r.lens, viewport: "bestFit" },
      },
      knownDeviations: r.knownDeviations,
      magick: [...r.magick, ...imDistort("BilinearReverse", roseArgs, true)],
    };
  })(),
  (() => {
    const r = resampling({
      virtualPixel: VirtualPixelMethod.TRANSPARENT,
      filter: FilterName.ROBIDOUX_SHARP,
    });
    return {
      id: "bilinearforward-gradient-ewa-viewport",
      description:
        "BilinearForward on gradient with alpha, EWA RobidouxSharp, user viewport with offset",
      source: "gradient",
      lens: {
        distortion: Distortion.BILINEAR_FORWARD,
        args: docsArgs,
        options: {
          ...r.lens,
          viewport: { x: 10, y: -10, width: 120, height: 140 },
        },
      },
      knownDeviations: r.knownDeviations,
      magick: [
        ...r.magick,
        ...imViewport(120, 140, 10, -10),
        ...imDistort("BilinearForward", docsArgs),
      ],
    };
  })(),
  ...(["BilinearForward", "BilinearReverse"] as const).map(
    (name): CompareCase => {
      const r = resampling({
        virtualPixel: VirtualPixelMethod.TRANSPARENT,
        filter: FilterName.ROBIDOUX,
      });
      return {
        id: `${name.toLowerCase()}-rose-3cp-affine-bestfit`,
        description: `${name} with 3 control points (falls back to Affine) on rose, EWA Robidoux, best-fit viewport`,
        source: "rose",
        lens: {
          distortion:
            name === "BilinearForward"
              ? Distortion.BILINEAR_FORWARD
              : Distortion.BILINEAR_REVERSE,
          args: threePointArgs,
          options: { ...r.lens, viewport: "bestFit" },
        },
        knownDeviations: r.knownDeviations,
        magick: [...r.magick, ...imDistort(name, threePointArgs, true)],
      };
    }
  ),
  (() => {
    // i = u, j = v * (1 - u / 256): c9 = 0, so IM solves the degenerate
    // (linear) case y = -c / b. b = 0 at i = 256 (inside the viewport).
    // prettier-ignore
    const args = [
      0, 0,       0, 0,
      128, 0,     128, 0,
      128, 128,   128, 64,
      0, 128,     0, 128,
    ];
    const r = resampling({
      virtualPixel: VirtualPixelMethod.TILE,
      interpolate: InterpolationMethod.BILINEAR,
    });
    return {
      id: "bilinearforward-checker-trapezoid-linear-viewport",
      description:
        "BilinearForward trapezoid with c9 = 0 (degenerate linear solution), interpolated lookup, tile virtual pixels, wide user viewport",
      source: "checker",
      lens: {
        distortion: Distortion.BILINEAR_FORWARD,
        args,
        options: {
          ...r.lens,
          matteColor: MATTE,
          viewport: { x: 0, y: 0, width: 288, height: 144 },
        },
      },
      knownDeviations: r.knownDeviations,
      magick: [
        ...r.magick,
        "-mattecolor",
        MATTE,
        ...imViewport(288, 144, 0, 0),
        ...imDistort("BilinearForward", args),
      ],
    };
  })(),
];
