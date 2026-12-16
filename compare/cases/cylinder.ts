import {
  Distortion,
  type DistortionServiceOptions,
  FilterName,
  InterpolationMethod,
  VirtualPixelMethod,
} from "../../src";
import { imDistort, imViewport, resampling, type Resampling } from "./helpers";
import type { CompareCase } from "./types";

const MATTE = "#ff0000";

/**
 * Extra settings of a Cylinder2Plane / Plane2Cylinder case.
 */
interface CylinderCaseExtras {
  /**
   * `+distort` / Lens viewport "bestFit".
   */
  bestFit?: boolean;

  /**
   * Source offset (IM -repage).
   */
  imageViewportOffset?: [number, number];

  /**
   * Matte color for invalid pixels (both sides). Default: transparent.
   */
  matte?: string;

  /**
   * User viewport (IM distort:viewport).
   */
  viewport?: { x: number; y: number; width: number; height: number };

  /**
   * Supersampling (IM distort:scale, then -scale back).
   */
  outputScaling?: number;
}

/**
 * Builds a Cylinder2Plane or Plane2Cylinder case.
 *
 * @param id
 * @param description
 * @param source
 * @param name IM distortion name.
 * @param fov Field of view angle, degrees.
 * @param settings
 * @param extras
 */
function cylinderCase(
  id: string,
  description: string,
  source: CompareCase["source"],
  name: "Cylinder2Plane" | "Plane2Cylinder",
  fov: number,
  settings: Resampling,
  extras: CylinderCaseExtras = {}
): CompareCase {
  const r = resampling(settings);
  const { bestFit, imageViewportOffset, matte, viewport, outputScaling } =
    extras;
  const options: DistortionServiceOptions = { ...r.lens };
  const magick = [];
  if (imageViewportOffset) {
    magick.push(
      "-repage",
      `+${imageViewportOffset[0]}+${imageViewportOffset[1]}`
    );
    options.imageViewportOffset = imageViewportOffset;
  }
  magick.push(...r.magick);
  if (matte) {
    magick.push("-mattecolor", matte);
    options.matteColor = matte;
  }
  if (viewport) {
    magick.push(
      ...imViewport(viewport.width, viewport.height, viewport.x, viewport.y)
    );
    options.viewport = viewport;
  } else if (bestFit) {
    options.viewport = "bestFit";
  }
  if (outputScaling) {
    magick.push("-set", "option:distort:scale", `${outputScaling}`);
    options.outputScaling = outputScaling;
  }
  magick.push(...imDistort(name, [fov], bestFit));
  if (outputScaling) {
    magick.push("-scale", `${100 / outputScaling}%`);
  }
  return {
    id,
    description,
    source,
    lens: {
      distortion:
        name === "Cylinder2Plane"
          ? Distortion.CYLINDER_TO_PLANE
          : Distortion.PLANE_TO_CYLINDER,
      args: [fov],
      options,
    },
    knownDeviations: r.knownDeviations,
    magick,
  };
}

/**
 * Cylinder2Plane and Plane2Cylinder distortion cases: -distort (source
 * viewport) and +distort (IM's exact geometry, destination centre moved to
 * its centre), EWA and interpolated lookup, a source offset with the best
 * fit, Plane2Cylinder's invalid area behind the horizon (matte colour, with
 * its anti-aliased band, also supersampled) and a user viewport showing the
 * background virtual pixels next to it.
 */
export const cylinderCases: CompareCase[] = [
  cylinderCase(
    "cylinder2plane-checker-default-ewa",
    "Cylinder2Plane 90 on checkerboard, EWA Robidoux, source viewport",
    "checker",
    "Cylinder2Plane",
    90,
    {
      virtualPixel: VirtualPixelMethod.TRANSPARENT,
      filter: FilterName.ROBIDOUX,
    }
  ),
  cylinderCase(
    "cylinder2plane-rose-wide-ewa-bestfit",
    "+distort Cylinder2Plane 120 on rose, EWA Robidoux, black virtual pixels",
    "rose",
    "Cylinder2Plane",
    120,
    { virtualPixel: VirtualPixelMethod.BLACK, filter: FilterName.ROBIDOUX },
    { bestFit: true }
  ),
  cylinderCase(
    "cylinder2plane-gradient-offset-point-bestfit",
    "+distort Cylinder2Plane 60 on gradient with alpha and source offset +10+5 (taller best fit), interpolated lookup (Catrom), mirror virtual pixels",
    "gradient",
    "Cylinder2Plane",
    60,
    {
      virtualPixel: VirtualPixelMethod.MIRROR,
      interpolate: InterpolationMethod.CATROM,
    },
    { bestFit: true, imageViewportOffset: [10, 5] }
  ),
  cylinderCase(
    "plane2cylinder-checker-default-ewa-bestfit",
    "+distort Plane2Cylinder 90 on checkerboard, EWA Robidoux",
    "checker",
    "Plane2Cylinder",
    90,
    {
      virtualPixel: VirtualPixelMethod.TRANSPARENT,
      filter: FilterName.ROBIDOUX,
    },
    { bestFit: true }
  ),
  cylinderCase(
    "plane2cylinder-checker-horizon-ewa",
    "Plane2Cylinder 150 on checkerboard, source viewport: invalid area behind the horizon in red matte with an anti-aliased band, EWA Lanczos, tile virtual pixels",
    "checker",
    "Plane2Cylinder",
    150,
    { virtualPixel: VirtualPixelMethod.TILE, filter: FilterName.LANCZOS },
    { matte: MATTE }
  ),
  cylinderCase(
    "plane2cylinder-rose-horizon-point-viewport",
    "Plane2Cylinder 160 on rose, user viewport 110x60-20-7: red matte behind the horizon, blue background virtual pixels, interpolated lookup (Bilinear)",
    "rose",
    "Plane2Cylinder",
    160,
    {
      virtualPixel: VirtualPixelMethod.BACKGROUND,
      background: "#0000ff",
      interpolate: InterpolationMethod.BILINEAR,
    },
    { matte: MATTE, viewport: { x: -20, y: -7, width: 110, height: 60 } }
  ),
  cylinderCase(
    "plane2cylinder-checker-horizon-supersample-2",
    "Plane2Cylinder 150 on checkerboard, source viewport, red matte behind the horizon, supersampling x2 (IM: distort:scale 2, then -scale 50%): the anti-aliased band scales, interpolated lookup (Bilinear)",
    "checker",
    "Plane2Cylinder",
    150,
    {
      virtualPixel: VirtualPixelMethod.EDGE,
      interpolate: InterpolationMethod.BILINEAR,
    },
    { matte: MATTE, outputScaling: 2 }
  ),
];
