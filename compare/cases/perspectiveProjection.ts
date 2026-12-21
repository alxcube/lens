import { Distortion, FilterName, VirtualPixelMethod } from "../../src";
import { imDistort, resampling } from "./helpers";
import type { CompareCase } from "./types";

// Forward perspective matrix [sx, ry, tx, rx, sy, ty, px, py].
const args = [0.9, 0.15, 10, -0.1, 0.85, 20, 0.0015, -0.001];

/**
 * PerspectiveProjection distortion cases.
 */
export const perspectiveProjectionCases: CompareCase[] = [
  (() => {
    const r = resampling({
      virtualPixel: VirtualPixelMethod.EDGE,
      filter: FilterName.ROBIDOUX,
    });
    return {
      id: "perspectiveprojection-checker-edge",
      description:
        "PerspectiveProjection on checkerboard, EWA Robidoux, edge virtual pixels",
      source: "checker",
      lens: {
        distortion: Distortion.PERSPECTIVE_PROJECTION,
        args,
        options: r.lens,
      },
      knownDeviations: r.knownDeviations,
      magick: [...r.magick, ...imDistort("PerspectiveProjection", args)],
    };
  })(),
  (() => {
    const r = resampling({
      virtualPixel: VirtualPixelMethod.TRANSPARENT,
      filter: FilterName.BOX,
    });
    return {
      id: "perspectiveprojection-rose-bestfit-box",
      description: "PerspectiveProjection on rose, best-fit viewport, EWA Box",
      source: "rose",
      lens: {
        distortion: Distortion.PERSPECTIVE_PROJECTION,
        args,
        options: { ...r.lens, viewport: "bestFit" },
      },
      knownDeviations: r.knownDeviations,
      magick: [...r.magick, ...imDistort("PerspectiveProjection", args, true)],
    };
  })(),
];
