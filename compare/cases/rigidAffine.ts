import {
  Distortion,
  FilterName,
  InterpolationMethod,
  VirtualPixelMethod,
} from "../../src";
import { imDistort, resampling } from "./helpers";
import type { CompareCase } from "./types";

// Four control points that no rigid transform maps exactly (the fit is a
// least-squares compromise).
// prettier-ignore
const checkerArgs = [
  0, 0,      20, 10,
  128, 0,    120, 40,
  0, 128,    -10, 110,
  128, 128,  95, 135,
];

// Two control points: exact scale, rotation and translation.
// prettier-ignore
const twoPointArgs = [
  10, 10,    30, 20,
  118, 10,   100, 70,
];

/**
 * RigidAffine distortion cases.
 */
export const rigidAffineCases: CompareCase[] = [
  (() => {
    const r = resampling({
      virtualPixel: VirtualPixelMethod.TRANSPARENT,
      filter: FilterName.ROBIDOUX,
    });
    return {
      id: "rigidaffine-checker-4cp-ewa",
      description:
        "RigidAffine, 4 control points (least squares) on checkerboard, EWA Robidoux, source viewport",
      source: "checker",
      lens: {
        distortion: Distortion.RIGID_AFFINE,
        args: checkerArgs,
        options: r.lens,
      },
      knownDeviations: r.knownDeviations,
      magick: [...r.magick, ...imDistort("RigidAffine", checkerArgs)],
    };
  })(),
  (() => {
    const r = resampling({
      virtualPixel: VirtualPixelMethod.MIRROR,
      interpolate: InterpolationMethod.BILINEAR,
    });
    return {
      id: "rigidaffine-rose-2cp-point-bestfit",
      description:
        "RigidAffine, 2 control points on rose, interpolated lookup (Bilinear), mirror virtual pixels, best-fit viewport",
      source: "rose",
      lens: {
        distortion: Distortion.RIGID_AFFINE,
        args: twoPointArgs,
        options: { ...r.lens, viewport: "bestFit" },
      },
      knownDeviations: r.knownDeviations,
      magick: [...r.magick, ...imDistort("RigidAffine", twoPointArgs, true)],
    };
  })(),
];
