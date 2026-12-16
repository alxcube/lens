import {
  Distortion,
  FilterName,
  InterpolationMethod,
  VirtualPixelMethod,
} from "../../src";
import { imDistort, resampling } from "./helpers";
import type { CompareCase } from "./types";

/**
 * ScaleRotateTranslate (SRT) distortion cases: different argument forms,
 * the default centre (with and without a source viewport offset), EWA and
 * interpolated lookup, source and best-fit viewports.
 */
export const scaleRotateTranslateCases: CompareCase[] = [
  (() => {
    // [scale, angle]: rotate and scale around the image centre.
    const args = [0.8, 30];
    const r = resampling({
      virtualPixel: VirtualPixelMethod.TRANSPARENT,
      filter: FilterName.ROBIDOUX,
    });
    return {
      id: "srt-checker-scale-angle-ewa",
      description:
        "SRT [scale, angle] on checkerboard, EWA Robidoux, source viewport",
      source: "checker",
      lens: {
        distortion: Distortion.SCALE_ROTATE_TRANSLATE,
        args,
        options: r.lens,
      },
      knownDeviations: r.knownDeviations,
      magick: [...r.magick, ...imDistort("SRT", args)],
    };
  })(),
  (() => {
    // [x, y, scaleX, scaleY, angle, newX, newY]: all 7 arguments.
    const args = [30, 40, 1.5, 0.75, -20, 70, 60];
    const r = resampling({
      virtualPixel: VirtualPixelMethod.EDGE,
      interpolate: InterpolationMethod.BILINEAR,
    });
    return {
      id: "srt-gradient-7args-point-bestfit",
      description:
        "SRT [x, y, sx, sy, angle, nx, ny] on gradient with alpha, interpolated lookup (Bilinear), best-fit viewport",
      source: "gradient",
      lens: {
        distortion: Distortion.SCALE_ROTATE_TRANSLATE,
        args,
        options: { ...r.lens, viewport: "bestFit" },
      },
      knownDeviations: r.knownDeviations,
      magick: [...r.magick, ...imDistort("SRT", args, true)],
    };
  })(),
  (() => {
    // [angle] only: the default centre includes the virtual offset (IM page).
    const args = [-45];
    const r = resampling({
      virtualPixel: VirtualPixelMethod.TRANSPARENT,
      filter: FilterName.ROBIDOUX_SHARP,
    });
    return {
      id: "srt-rose-angle-offset-bestfit",
      description:
        "SRT [angle] on rose with source offset +10+5 (IM -page), EWA RobidouxSharp, best-fit viewport",
      source: "rose",
      lens: {
        distortion: Distortion.SCALE_ROTATE_TRANSLATE,
        args,
        options: {
          ...r.lens,
          imageViewportOffset: [10, 5],
          viewport: "bestFit",
        },
      },
      knownDeviations: r.knownDeviations,
      magick: [
        "-repage",
        "+10+5",
        ...r.magick,
        ...imDistort("SRT", args, true),
      ],
    };
  })(),
  (() => {
    // Plain -distort with a source offset: IM has no best fit here, so the
    // offset only moves the default centre; the source is looked up without
    // subtracting it, and the output is WxH+0+0.
    const args = [-30];
    const r = resampling({
      virtualPixel: VirtualPixelMethod.TRANSPARENT,
      filter: FilterName.ROBIDOUX_SHARP,
    });
    return {
      id: "srt-rose-angle-offset-source",
      description:
        "SRT [angle] on rose with source offset +10+5 (IM -page), EWA RobidouxSharp, source viewport (-distort)",
      source: "rose",
      lens: {
        distortion: Distortion.SCALE_ROTATE_TRANSLATE,
        args,
        options: { ...r.lens, imageViewportOffset: [10, 5] },
      },
      knownDeviations: r.knownDeviations,
      magick: ["-repage", "+10+5", ...r.magick, ...imDistort("SRT", args)],
    };
  })(),
];
