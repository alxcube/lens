import { Distortion, FilterName, VirtualPixelMethod } from "../../src";
import { imDistort, resampling } from "./helpers";
import type { CompareCase } from "./types";

// Mild keystone (same as perspective-checker-tilt-*): mixes slight
// magnification and minification, so blur, ringing and aliasing of the filter
// show on the checkerboard edges.
// prettier-ignore
const tiltArgs = [
  0, 0,       20, 30,
  127, 0,     100, 10,
  0, 127,     5, 120,
  127, 127,   120, 100,
];

// Rotation by 15 degrees and scale 0.35 around the center (strong
// minification): EWA averages many source pixels, negative lobes meet alpha.
// prettier-ignore
const minifyArgs = [
  0.338074, 0.090587, -0.090587, 0.338074, 48.160808, 36.565715,
];

/**
 * Filters added after Robidoux, RobidouxSharp and Box, which other cases
 * already cover.
 */
const NEW_FILTERS = Object.values(FilterName).filter(
  (f) =>
    f !== FilterName.ROBIDOUX &&
    f !== FilterName.ROBIDOUX_SHARP &&
    f !== FilterName.BOX
);

/**
 * Filters (one per weighting function family) also compared on the
 * gradient with alpha under strong minification.
 */
const GRADIENT_FILTERS = [
  FilterName.TRIANGLE,
  FilterName.GAUSSIAN,
  FilterName.QUADRATIC,
  FilterName.MITCHELL,
  FilterName.SINC,
  FilterName.SINC_FAST,
  FilterName.KAISER,
  FilterName.LAGRANGE,
  FilterName.LANCZOS,
  FilterName.CUBIC_SPLINE,
];

/**
 * EWA resample filter cases.
 */
export const resampleFilterCases: CompareCase[] = [
  ...NEW_FILTERS.map((filter): CompareCase => {
    const r = resampling({
      virtualPixel: VirtualPixelMethod.TRANSPARENT,
      filter,
    });
    return {
      id: `filter-${filter.toLowerCase()}-perspective-checker`,
      description: `Perspective keystone on checkerboard, EWA ${filter}, transparent virtual pixels`,
      source: "checker",
      lens: {
        distortion: Distortion.PERSPECTIVE,
        args: tiltArgs,
        options: r.lens,
      },
      knownDeviations: r.knownDeviations,
      magick: [...r.magick, ...imDistort("Perspective", tiltArgs)],
    };
  }),
  ...GRADIENT_FILTERS.map((filter): CompareCase => {
    const r = resampling({
      virtualPixel: VirtualPixelMethod.TRANSPARENT,
      filter,
    });
    return {
      id: `filter-${filter.toLowerCase()}-affineprojection-gradient-minify`,
      description: `AffineProjection scale 0.35 on gradient with alpha, EWA ${filter}`,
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
