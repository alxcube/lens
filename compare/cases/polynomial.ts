import { Distortion, FilterName, VirtualPixelMethod } from "../../src";
import { polynomialControlPoints } from "../../spec/fixtures/polynomialControlPoints";
import { KNOWN_DEVIATIONS, imDistort, resampling } from "./helpers";
import type { CompareCase } from "./types";

/**
 * Polynomial distortion cases. Control points are the IM docs grid16 set,
 * which is made for a 128 px grid, so they fit the checkerboard.
 */
export const polynomialCases: CompareCase[] = [
  ...([2, 3] as const).map((order): CompareCase => {
    const args = [order, ...polynomialControlPoints];
    const r = resampling({
      virtualPixel: VirtualPixelMethod.TRANSPARENT,
      filter: FilterName.ROBIDOUX,
    });
    return {
      id: `polynomial-checker-order${order}`,
      description: `Polynomial order ${order} on checkerboard (grid16 control points), EWA Robidoux`,
      source: "checker",
      lens: { distortion: Distortion.POLYNOMIAL, args, options: r.lens },
      knownDeviations:
        order === 3
          ? [...r.knownDeviations, KNOWN_DEVIATIONS.polynomialOrder3Edges]
          : r.knownDeviations,
      magick: [...r.magick, ...imDistort("Polynomial", args)],
    };
  }),
  (() => {
    const args = [2, ...polynomialControlPoints];
    const r = resampling({
      virtualPixel: VirtualPixelMethod.MIRROR,
      filter: FilterName.ROBIDOUX_SHARP,
    });
    return {
      id: "polynomial-gradient-order2-bestfit",
      description:
        "Polynomial order 2 on gradient with alpha, best-fit viewport, mirror virtual pixels",
      source: "gradient",
      lens: {
        distortion: Distortion.POLYNOMIAL,
        args,
        options: { ...r.lens, viewport: "bestFit" },
      },
      knownDeviations: r.knownDeviations,
      magick: [...r.magick, ...imDistort("Polynomial", args, true)],
    };
  })(),
];
