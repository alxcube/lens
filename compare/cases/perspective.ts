import {
  Distortion,
  FilterName,
  InterpolationMethod,
  VirtualPixelMethod,
} from "../../src";
import { KNOWN_DEVIATIONS, imDistort, imViewport, resampling } from "./helpers";
import type { CompareCase } from "./types";

// Mild keystone.
// prettier-ignore
const tiltArgs = [
  0, 0,       20, 30,
  127, 0,     100, 10,
  0, 127,     5, 120,
  127, 127,   120, 100,
];

// The tiled checkerboard example from the IM docs ("Perspective" in
// Usage/distorts), scaled to 128 px: the plane runs to the horizon, so the
// output has the "sky" (matte color) and EWA hits its size limits.
// prettier-ignore
const horizonArgs = [
  0, 0,       28, 85,
  128, 0,     100, 90,
  0, 128,     7, 118,
  128, 128,   121, 125,
];

/**
 * Perspective distortion cases.
 */
export const perspectiveCases: CompareCase[] = [
  ...[FilterName.ROBIDOUX, FilterName.ROBIDOUX_SHARP].map(
    (filter): CompareCase => {
      const r = resampling({
        virtualPixel: VirtualPixelMethod.TRANSPARENT,
        filter,
      });
      return {
        id: `perspective-checker-tilt-${filter.toLowerCase()}`,
        description: `Perspective keystone on checkerboard, EWA ${filter}`,
        source: "checker",
        lens: {
          distortion: Distortion.PERSPECTIVE,
          args: tiltArgs,
          options: r.lens,
        },
        knownDeviations: r.knownDeviations,
        magick: [...r.magick, ...imDistort("Perspective", tiltArgs)],
      };
    }
  ),
  ...(
    [
      InterpolationMethod.AVERAGE,
      InterpolationMethod.AVERAGE_16,
      InterpolationMethod.INTEGER,
      InterpolationMethod.BACKGROUND,
    ] as const
  ).map((interpolate): CompareCase => {
    const r = resampling({
      virtualPixel: VirtualPixelMethod.EDGE,
      interpolate,
      background: "#3366cc",
    });
    const name = r.magick[r.magick.length - 1];
    return {
      id: `perspective-checker-tilt-point-${name.toLowerCase()}`,
      description: `Perspective keystone on checkerboard, interpolated lookup (${name}), edge virtual pixels`,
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
  (() => {
    const r = resampling({
      virtualPixel: VirtualPixelMethod.TILE,
      filter: FilterName.ROBIDOUX,
    });
    return {
      id: "perspective-checker-horizon-tile",
      description:
        "Perspective to the horizon on tiled checkerboard, EWA Robidoux, viewport 160x128+0+0",
      source: "checker",
      lens: {
        distortion: Distortion.PERSPECTIVE,
        args: horizonArgs,
        options: {
          ...r.lens,
          viewport: { x: 0, y: 0, width: 160, height: 128 },
        },
      },
      knownDeviations: r.knownDeviations,
      magick: [
        ...r.magick,
        ...imViewport(160, 128, 0, 0),
        ...imDistort("Perspective", horizonArgs),
      ],
    };
  })(),
  (() => {
    const r = resampling({
      virtualPixel: VirtualPixelMethod.TRANSPARENT,
      filter: FilterName.ROBIDOUX,
    });
    return {
      id: "perspective-gradient-bestfit",
      description:
        "Perspective keystone on gradient with alpha, best-fit viewport (+distort)",
      source: "gradient",
      lens: {
        distortion: Distortion.PERSPECTIVE,
        args: tiltArgs,
        options: { ...r.lens, viewport: "bestFit" },
      },
      knownDeviations: r.knownDeviations,
      magick: [...r.magick, ...imDistort("Perspective", tiltArgs, true)],
    };
  })(),
  (() => {
    const r = resampling({
      virtualPixel: VirtualPixelMethod.TILE,
      filter: FilterName.ROBIDOUX,
    });
    return {
      id: "perspective-checker-horizon-supersample-4",
      description:
        "Perspective to the horizon, supersampling x4 (IM: distort:scale 4, then -scale 25%)",
      source: "checker",
      lens: {
        distortion: Distortion.PERSPECTIVE,
        args: horizonArgs,
        options: { ...r.lens, outputScaling: 4 },
      },
      knownDeviations: r.knownDeviations,
      magick: [
        ...r.magick,
        "-set",
        "option:distort:scale",
        "4",
        ...imDistort("Perspective", horizonArgs),
        "-scale",
        "25%",
      ],
    };
  })(),
  (() => {
    // Three control points: ImageMagick falls back to Affine.
    // prettier-ignore
    const args = [
      0, 0,     10, 5,
      70, 0,    75, 20,
      0, 46,    0, 50,
    ];
    const r = resampling({
      virtualPixel: VirtualPixelMethod.TRANSPARENT,
      filter: FilterName.ROBIDOUX,
    });
    return {
      id: "perspective-rose-3cp-affine-bestfit",
      description:
        "Perspective with 3 control points (falls back to Affine) on rose, EWA Robidoux, best-fit viewport",
      source: "rose",
      lens: {
        distortion: Distortion.PERSPECTIVE,
        args,
        options: { ...r.lens, viewport: "bestFit" },
      },
      knownDeviations: r.knownDeviations,
      magick: [...r.magick, ...imDistort("Perspective", args, true)],
    };
  })(),
  (() => {
    // Forward matrix whose reverse has c6 = -0.02, c7 = 0.03: the image
    // origin is on the ground side and the horizon crosses the view, so the
    // anti-aliased horizon band (IM: |r|*2 < |c7|*output_scaling) differs
    // from a band that ignores output scaling.
    const args = [1, 0, 0, 0, 1, 0, 0.02, -0.03];
    const r = resampling({
      virtualPixel: VirtualPixelMethod.TILE,
      filter: FilterName.ROBIDOUX,
    });
    return {
      id: "perspective-checker-horizon-band-supersample-4",
      description:
        "PerspectiveProjection with the horizon in view (red matte sky), supersampling x4: the anti-aliased horizon band scales with output scaling",
      source: "checker",
      lens: {
        distortion: Distortion.PERSPECTIVE_PROJECTION,
        args,
        options: { ...r.lens, matteColor: "#ff0000", outputScaling: 4 },
      },
      knownDeviations: [...r.knownDeviations, KNOWN_DEVIATIONS.supersampleHdri],
      magick: [
        ...r.magick,
        "-mattecolor",
        "#ff0000",
        "-set",
        "option:distort:scale",
        "4",
        ...imDistort("PerspectiveProjection", args),
        "-scale",
        "25%",
      ],
    };
  })(),
];
