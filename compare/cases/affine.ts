import {
  Distortion,
  FilterName,
  InterpolationMethod,
  VirtualPixelMethod,
} from "../../src";
import { KNOWN_DEVIATIONS, imDistort, imViewport, resampling } from "./helpers";
import type { CompareCase } from "./types";

// Rotates/shears the 128px checkerboard by three control point pairs.
// prettier-ignore
const checkerArgs = [
  0, 0,      10, 20,
  128, 0,    110, 5,
  0, 128,    30, 118,
];

/**
 * Affine distortion cases.
 */
export const affineCases: CompareCase[] = [
  ...[FilterName.ROBIDOUX, FilterName.ROBIDOUX_SHARP, FilterName.BOX].map(
    (filter): CompareCase => {
      const r = resampling({
        virtualPixel: VirtualPixelMethod.TRANSPARENT,
        filter,
      });
      return {
        id: `affine-checker-ewa-${filter.toLowerCase()}`,
        description: `Affine (control points) on checkerboard, EWA ${filter}, transparent virtual pixels`,
        source: "checker",
        lens: {
          distortion: Distortion.AFFINE,
          args: checkerArgs,
          options: r.lens,
        },
        knownDeviations: r.knownDeviations,
        magick: [...r.magick, ...imDistort("Affine", checkerArgs)],
      };
    }
  ),
  (() => {
    const r = resampling({
      virtualPixel: VirtualPixelMethod.MIRROR,
      interpolate: InterpolationMethod.AVERAGE,
    });
    return {
      id: "affine-checker-point-average-mirror",
      description:
        "Affine on checkerboard, interpolated lookup (Average), mirror virtual pixels",
      source: "checker",
      lens: {
        distortion: Distortion.AFFINE,
        args: checkerArgs,
        options: r.lens,
      },
      knownDeviations: r.knownDeviations,
      magick: [...r.magick, ...imDistort("Affine", checkerArgs)],
    };
  })(),
  (() => {
    const r = resampling({
      virtualPixel: VirtualPixelMethod.EDGE,
      filter: FilterName.ROBIDOUX,
    });
    return {
      id: "affine-gradient-bestfit",
      description:
        "Affine on gradient with alpha, best-fit viewport (+distort), edge virtual pixels",
      source: "gradient",
      lens: {
        distortion: Distortion.AFFINE,
        args: checkerArgs,
        options: { ...r.lens, viewport: "bestFit" },
      },
      knownDeviations: r.knownDeviations,
      magick: [...r.magick, ...imDistort("Affine", checkerArgs, true)],
    };
  })(),
  (() => {
    const r = resampling({
      virtualPixel: VirtualPixelMethod.TRANSPARENT,
      filter: FilterName.ROBIDOUX,
    });
    return {
      id: "affine-checker-supersample-2",
      description:
        "Affine on checkerboard, EWA Robidoux, supersampling x2 (IM: distort:scale 2, then -scale 50%)",
      source: "checker",
      lens: {
        distortion: Distortion.AFFINE,
        args: checkerArgs,
        options: { ...r.lens, outputScaling: 2 },
      },
      knownDeviations: [...r.knownDeviations, KNOWN_DEVIATIONS.supersampleHdri],
      magick: [
        ...r.magick,
        "-set",
        "option:distort:scale",
        "2",
        ...imDistort("Affine", checkerArgs),
        "-scale",
        "50%",
      ],
    };
  })(),
  (() => {
    const r = resampling({
      virtualPixel: VirtualPixelMethod.TILE,
      filter: FilterName.ROBIDOUX,
    });
    return {
      id: "affine-checker-viewport-tile",
      description:
        "Affine on checkerboard, user viewport 192x192-32-32, tile virtual pixels",
      source: "checker",
      lens: {
        distortion: Distortion.AFFINE,
        args: checkerArgs,
        options: {
          ...r.lens,
          viewport: { x: -32, y: -32, width: 192, height: 192 },
        },
      },
      knownDeviations: r.knownDeviations,
      magick: [
        ...r.magick,
        ...imViewport(192, 192, -32, -32),
        ...imDistort("Affine", checkerArgs),
      ],
    };
  })(),
];
