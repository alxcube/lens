import {
  Distortion,
  FilterName,
  InterpolationMethod,
  VirtualPixelMethod,
} from "../../src";
import { imDistort, resampling } from "./helpers";
import type { CompareCase } from "./types";

/**
 * Arc distortion cases. ImageMagick always uses a best-fit viewport for Arc;
 * the cases use +distort and Lens viewport "bestFit" to make that explicit.
 */
export const arcCases: CompareCase[] = [
  (() => {
    const args = [60];
    const r = resampling({
      virtualPixel: VirtualPixelMethod.TRANSPARENT,
      filter: FilterName.ROBIDOUX,
    });
    return {
      id: "arc-rose-60",
      description: "Arc 60 on rose, EWA Robidoux",
      source: "rose",
      lens: {
        distortion: Distortion.ARC,
        args,
        options: { ...r.lens, viewport: "bestFit" },
      },
      knownDeviations: r.knownDeviations,
      magick: [...r.magick, ...imDistort("Arc", args, true)],
    };
  })(),
  (() => {
    const args = [270, 45, 90, 30];
    const r = resampling({
      virtualPixel: VirtualPixelMethod.TRANSPARENT,
      filter: FilterName.ROBIDOUX_SHARP,
    });
    return {
      id: "arc-checker-270-radii",
      description:
        "Arc 270, rotation 45, radii 90/30 on checkerboard, EWA RobidouxSharp",
      source: "checker",
      lens: {
        distortion: Distortion.ARC,
        args,
        options: { ...r.lens, viewport: "bestFit" },
      },
      knownDeviations: r.knownDeviations,
      magick: [...r.magick, ...imDistort("Arc", args, true)],
    };
  })(),
  (() => {
    const args = [120, 30, 100];
    const r = resampling({
      virtualPixel: VirtualPixelMethod.TRANSPARENT,
      filter: FilterName.ROBIDOUX,
    });
    return {
      id: "arc-rose-120-outer-radius",
      description:
        "Arc 120, rotation 30, outer radius 100 only (radial size scaled) on rose, EWA Robidoux",
      source: "rose",
      lens: {
        distortion: Distortion.ARC,
        args,
        options: { ...r.lens, viewport: "bestFit" },
      },
      knownDeviations: r.knownDeviations,
      magick: [...r.magick, ...imDistort("Arc", args, true)],
    };
  })(),
  (() => {
    const args = [360];
    const r = resampling({
      virtualPixel: VirtualPixelMethod.TILE,
      interpolate: InterpolationMethod.AVERAGE_9,
    });
    return {
      id: "arc-checker-360-point-average9",
      description:
        "Arc 360 on checkerboard, interpolated lookup (Average9), tile virtual pixels",
      source: "checker",
      lens: {
        distortion: Distortion.ARC,
        args,
        options: { ...r.lens, viewport: "bestFit" },
      },
      knownDeviations: r.knownDeviations,
      magick: [...r.magick, ...imDistort("Arc", args, true)],
    };
  })(),
  (() => {
    // Arc always uses best fit, but IM never subtracts the page offset for
    // it: a source offset changes nothing but the output page.
    const args = [60];
    const r = resampling({
      virtualPixel: VirtualPixelMethod.TRANSPARENT,
      filter: FilterName.ROBIDOUX,
    });
    return {
      id: "arc-rose-60-offset",
      description:
        "Arc 60 on rose with source offset +10+5 (IM -page), EWA Robidoux",
      source: "rose",
      lens: {
        distortion: Distortion.ARC,
        args,
        options: { ...r.lens, imageViewportOffset: [10, 5] },
      },
      knownDeviations: r.knownDeviations,
      magick: ["-repage", "+10+5", ...r.magick, ...imDistort("Arc", args)],
    };
  })(),
];
