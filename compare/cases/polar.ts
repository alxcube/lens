import {
  Distortion,
  FilterName,
  InterpolationMethod,
  VirtualPixelMethod,
} from "../../src";
import {
  KNOWN_DEVIATIONS,
  imDistort,
  imViewport,
  resampling,
  type Resampling,
} from "./helpers";
import type { CompareCase } from "./types";

/**
 * Builds a Polar or DePolar case.
 *
 * @param id
 * @param description
 * @param source
 * @param name IM distortion name.
 * @param args
 * @param bestFit `+distort` / Lens viewport "bestFit".
 * @param settings
 * @param imageViewportOffset Source offset (IM -repage).
 */
function polarCase(
  id: string,
  description: string,
  source: CompareCase["source"],
  name: "Polar" | "DePolar",
  args: number[],
  bestFit: boolean,
  settings: Resampling,
  imageViewportOffset?: [number, number]
): CompareCase {
  const r = resampling(settings);
  const repage = imageViewportOffset
    ? ["-repage", `+${imageViewportOffset[0]}+${imageViewportOffset[1]}`]
    : [];
  return {
    id,
    description,
    source,
    lens: {
      distortion: name === "Polar" ? Distortion.POLAR : Distortion.DE_POLAR,
      args,
      options: {
        ...r.lens,
        ...(bestFit ? { viewport: "bestFit" as const } : {}),
        ...(imageViewportOffset ? { imageViewportOffset } : {}),
      },
    },
    knownDeviations: r.knownDeviations,
    magick: [...repage, ...r.magick, ...imDistort(name, args, bestFit)],
  };
}

/**
 * Polar and DePolar distortion cases: default radius (closest edge) and
 * furthest corner (-1), Rmin > 0, explicit centre (also on a pixel centre,
 * r = 0), partial and start-only angle ranges, -distort (source viewport)
 * and +distort (Polar: square around the outer circle, centred at the
 * origin with fewer than 2 arguments; DePolar: IM's exact geometry), EWA
 * and interpolated lookup, a source offset with DePolar's best fit.
 */
export const polarCases: CompareCase[] = [
  polarCase(
    "polar-rose-default-ewa",
    "Polar 0 (Rmax = closest edge, image centre) on rose, EWA Robidoux, source viewport",
    "rose",
    "Polar",
    [0],
    false,
    {
      virtualPixel: VirtualPixelMethod.TRANSPARENT,
      filter: FilterName.ROBIDOUX,
    }
  ),
  polarCase(
    "polar-checker-default-ewa-bestfit",
    "+distort Polar 0 on checkerboard: best fit centred at the origin, EWA Robidoux",
    "checker",
    "Polar",
    [0],
    true,
    {
      virtualPixel: VirtualPixelMethod.TRANSPARENT,
      filter: FilterName.ROBIDOUX,
    }
  ),
  polarCase(
    "polar-rose-partial-point-bestfit",
    "+distort Polar [60 20 35 23 -90 90] (Rmin > 0, half circle) on rose, interpolated lookup (Bilinear), edge virtual pixels",
    "rose",
    "Polar",
    [60, 20, 35, 23, -90, 90],
    true,
    {
      virtualPixel: VirtualPixelMethod.EDGE,
      interpolate: InterpolationMethod.BILINEAR,
    }
  ),
  polarCase(
    "polar-gradient-start-angle-ewa",
    "Polar [60 16 64.5 64.5 30] (centre on a pixel centre, full circle from 30 degrees) on gradient with alpha, EWA Lanczos, tile virtual pixels",
    "gradient",
    "Polar",
    [60, 16, 64.5, 64.5, 30],
    false,
    { virtualPixel: VirtualPixelMethod.TILE, filter: FilterName.LANCZOS }
  ),
  polarCase(
    "depolar-checker-default-ewa",
    "DePolar 0 on checkerboard, EWA Robidoux, source viewport",
    "checker",
    "DePolar",
    [0],
    false,
    {
      virtualPixel: VirtualPixelMethod.TRANSPARENT,
      filter: FilterName.ROBIDOUX,
    }
  ),
  polarCase(
    "depolar-rose-corner-ewa-bestfit",
    "+distort DePolar -1 (Rmax = furthest corner) on rose, EWA Robidoux, black virtual pixels",
    "rose",
    "DePolar",
    [-1],
    true,
    { virtualPixel: VirtualPixelMethod.BLACK, filter: FilterName.ROBIDOUX }
  ),
  polarCase(
    "depolar-checker-partial-point-bestfit",
    "+distort DePolar [70 10 60 70 45 270] (Rmin > 0, partial range) on checkerboard, interpolated lookup (Catrom), mirror virtual pixels",
    "checker",
    "DePolar",
    [70, 10, 60, 70, 45, 270],
    true,
    {
      virtualPixel: VirtualPixelMethod.MIRROR,
      interpolate: InterpolationMethod.CATROM,
    }
  ),
  polarCase(
    "depolar-rose-offset-point-bestfit",
    "+distort DePolar 0 on rose with source offset +10+5 (default centre includes it), interpolated lookup (Bilinear), transparent virtual pixels",
    "rose",
    "DePolar",
    [0],
    true,
    {
      virtualPixel: VirtualPixelMethod.TRANSPARENT,
      interpolate: InterpolationMethod.BILINEAR,
    },
    [10, 5]
  ),
  (() => {
    // IM ignores the destination offset for DePolar (see
    // KNOWN_DEVIATIONS.dePolarViewportOffset): its pixels equal Lens with
    // viewport { x: 0, y: 0, width: 100, height: 60 } (checked: max diff 0).
    const args = [0];
    const r = resampling({
      virtualPixel: VirtualPixelMethod.TRANSPARENT,
      filter: FilterName.ROBIDOUX,
    });
    return {
      id: "depolar-checker-viewport-offset-ewa",
      description:
        "DePolar 0 on checkerboard, EWA Robidoux, user viewport 100x60+10+5 (IM ignores the offset in the mapping)",
      source: "checker",
      lens: {
        distortion: Distortion.DE_POLAR,
        args,
        options: {
          ...r.lens,
          viewport: { x: 10, y: 5, width: 100, height: 60 },
        },
      },
      knownDeviations: [
        ...r.knownDeviations,
        KNOWN_DEVIATIONS.dePolarViewportOffset,
      ],
      magick: [
        ...r.magick,
        ...imViewport(100, 60, 10, 5),
        ...imDistort("DePolar", args),
      ],
    };
  })(),
];
