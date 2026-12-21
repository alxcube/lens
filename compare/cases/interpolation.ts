import { Distortion, InterpolationMethod, VirtualPixelMethod } from "../../src";
import {
  INTERPOLATION_NAMES,
  KNOWN_DEVIATIONS,
  imDistort,
  resampling,
} from "./helpers";
import type { CompareCase } from "./types";

// Mild keystone (same as the perspective cases).
// prettier-ignore
const tiltArgs = [
  0, 0,       20, 30,
  127, 0,     100, 10,
  0, 127,     5, 120,
  127, 127,   120, 100,
];

// Magnifies (about 1.7x) and rotates the top-left part of the source, so the
// image edges (virtual pixels) and the transparent hole of the gradient source
// are both in view.
// prettier-ignore
const zoomArgs = [
  -6, -6,     0, 0,
  70, 0,      128, 12,
  0, 70,      -8, 128,
];

/**
 * Interpolation methods covered by the interpolated lookup cases below.
 */
const methods = [
  InterpolationMethod.BILINEAR,
  InterpolationMethod.BLEND,
  InterpolationMethod.CATROM,
  InterpolationMethod.MESH,
  InterpolationMethod.NEAREST,
  InterpolationMethod.SPLINE,
] as const;

/**
 * Interpolated lookup cases (IM: -filter Point -interpolate <method>) for
 * every interpolation method, on two distortions and sources: an opaque
 * checkerboard with edge virtual pixels, and a magnified gradient with alpha
 * (including a fully transparent hole) with transparent virtual pixels.
 */
export const interpolationCases: CompareCase[] = methods.flatMap(
  (interpolate): CompareCase[] => {
    const name = INTERPOLATION_NAMES[interpolate];
    const slug = name.toLowerCase();
    const edge = resampling({
      virtualPixel: VirtualPixelMethod.EDGE,
      interpolate,
      background: "#3366cc",
    });
    const transparent = resampling({
      virtualPixel: VirtualPixelMethod.TRANSPARENT,
      interpolate,
    });
    return [
      {
        id: `interpolate-${slug}-perspective-checker-edge`,
        description: `Perspective keystone on checkerboard, interpolated lookup (${name}), edge virtual pixels`,
        source: "checker",
        lens: {
          distortion: Distortion.PERSPECTIVE,
          args: tiltArgs,
          options: edge.lens,
        },
        knownDeviations: edge.knownDeviations,
        magick: [...edge.magick, ...imDistort("Perspective", tiltArgs)],
      },
      {
        id: `interpolate-${slug}-affine-gradient-zoom-transparent`,
        description: `Affine magnification of gradient with alpha, interpolated lookup (${name}), transparent virtual pixels`,
        source: "gradient",
        lens: {
          distortion: Distortion.AFFINE,
          args: zoomArgs,
          options: transparent.lens,
        },
        knownDeviations: transparent.knownDeviations,
        // Lattice hits: the zoom puts source pixel edges exactly on output
        // pixel centres.
        gpu:
          interpolate === InterpolationMethod.NEAREST
            ? { knownDeviations: [KNOWN_DEVIATIONS.gpuNearestFlip] }
            : undefined,
        magick: [...transparent.magick, ...imDistort("Affine", zoomArgs)],
      },
    ];
  }
);
