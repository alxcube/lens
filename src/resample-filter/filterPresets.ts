/* eslint-disable no-loss-of-precision -- constants copied verbatim from IM resize.c */
import { FilterName } from "./FilterName";
import type { ResampleFilterPreset } from "./ResampleFilterPreset";

/**
 * Zero crossings of Jinc(x) (J1(pi x) / x), from IM resize.c `jinc_zeros[]`.
 * IM converts a Jinc filter's lobe count to its support with this table.
 */
const JINC_ZEROS = [
  1.2196698912665045, 2.2331305943815286, 3.2383154841662362,
] as const;

/**
 * Support of a 3-lobe Jinc filter.
 */
const JINC_3 = JINC_ZEROS[2];

/**
 * Support of a 2-lobe Jinc filter.
 */
const JINC_2 = JINC_ZEROS[1];

/**
 * IM `filters[Jinc].scale`: first crossing, used when Jinc is a window.
 */
const JINC_FIRST_CROSSING = JINC_ZEROS[0];

/**
 * IM `filters[Box].scale`. The Box window is never evaluated, but IM sets the
 * scale from it anyway.
 */
const BOX_FIRST_CROSSING = 0.5;

/**
 * IM AcquireResizeFilter(): `scale = filters[window].scale *
 * MagickSafeReciprocal(window_support)`.
 *
 * @param firstCrossing Window function's first crossing (IM `filters[].scale`).
 * @param windowSupport Window support (the filter support by default).
 */
function windowScale(firstCrossing: number, windowSupport: number): number {
  return firstCrossing * (1 / windowSupport);
}

/**
 * Unwindowed (Box window) filter preset.
 *
 * @param filterFunctionFactory
 * @param filterFunctionFactoryArgs
 * @param support
 */
function unwindowed(
  filterFunctionFactory: string,
  filterFunctionFactoryArgs: number[],
  support: number
): ResampleFilterPreset {
  return {
    filterFunctionFactory,
    filterFunctionFactoryArgs,
    windowFunctionFactory: "Box",
    windowFunctionFactoryArgs: [],
    support,
    scale: windowScale(BOX_FIRST_CROSSING, support),
  };
}

/**
 * 3-lobe Jinc filter windowed by the given function. IM promotes the 1D
 * windowed Sinc filters (Hann, Hamming, Blackman, Kaiser, Parzen, Bohman,
 * Bartlett) to windowed Jinc for cylindrical use.
 *
 * @param windowFunctionFactory
 * @param windowFunctionFactoryArgs
 * @param firstCrossing Window function's first crossing (IM `filters[].scale`).
 */
function windowedJinc(
  windowFunctionFactory: string,
  windowFunctionFactoryArgs: number[],
  firstCrossing: number
): ResampleFilterPreset {
  return {
    filterFunctionFactory: "Jinc",
    filterFunctionFactoryArgs: [],
    windowFunctionFactory,
    windowFunctionFactoryArgs,
    support: JINC_3,
    scale: windowScale(firstCrossing, JINC_3),
  };
}

/**
 * Jinc-windowed Jinc (cylindrical Lanczos) with the given support and blur.
 *
 * @param support
 * @param blur
 */
function jincJinc(support: number, blur?: number): ResampleFilterPreset {
  const preset: ResampleFilterPreset = {
    filterFunctionFactory: "Jinc",
    filterFunctionFactoryArgs: [],
    windowFunctionFactory: "Jinc",
    windowFunctionFactoryArgs: [],
    support,
    scale: windowScale(JINC_FIRST_CROSSING, support),
  };
  if (blur !== undefined) {
    preset.blur = blur;
  }
  return preset;
}

/**
 * Creates the built-in filter presets. Each one reproduces what ImageMagick
 * 7.1.2 AcquireResizeFilter() (MagickCore/resize.c) sets up for cylindrical
 * (EWA) use, i.e. for `-filter <name> -distort ...`: its `mapping[]` and
 * `filters[]` tables, the Sinc to Jinc promotion, the cylindrical Box and
 * Lanczos special cases, the Jinc lobes to support conversion, the sharpening
 * blurs, and `scale = filters[window].scale / window_support`.
 *
 * @internal
 */
export function createFilterPresets(): Record<
  FilterName,
  ResampleFilterPreset
> {
  // Robidoux: Keys cubic close to Lanczos2 sharpened.
  const robidoux = unwindowed(
    "CubicBC",
    [0.37821575509399867, 0.31089212245300067],
    2
  );
  // RobidouxSharp: sharper version of Robidoux.
  const robidouxSharp = unwindowed(
    "CubicBC",
    [0.2620145123990142, 0.3689927438004929],
    2
  );

  return {
    [FilterName.ROBIDOUX]: robidoux,
    [FilterName.ROBIDOUX_SHARP]: robidouxSharp,
    // Cylindrical Box support is sqrt(2)/2 (IM MagickSQ1_2), so the unit
    // ellipse reaches the corners of the pixel square.
    [FilterName.BOX]: unwindowed("Box", [], Math.SQRT1_2),
    [FilterName.TRIANGLE]: unwindowed("Triangle", [], 1),
    // Hermite: cubic B = C = 0.
    [FilterName.HERMITE]: unwindowed("CubicBC", [0, 0], 1),
    [FilterName.HANN]: windowedJinc("Hann", [], 1),
    [FilterName.HAMMING]: windowedJinc("Hamming", [], 1),
    [FilterName.BLACKMAN]: windowedJinc("Blackman", [], 1),
    // Default sigma 0.5 (IM "filter:sigma"); support stays 2 for sigma <= 0.5.
    [FilterName.GAUSSIAN]: unwindowed("Gaussian", [0.5], 2),
    [FilterName.QUADRATIC]: unwindowed("Quadratic", [], 1.5),
    // General cubic: B-spline, B = 1, C = 0.
    [FilterName.CUBIC]: unwindowed("CubicBC", [1, 0], 2),
    // Catmull-Rom: B = 0, C = 1/2.
    [FilterName.CATROM]: unwindowed("CubicBC", [0, 0.5], 2),
    // Mitchell-Netravali: B = C = 1/3.
    [FilterName.MITCHELL]: unwindowed("CubicBC", [1 / 3, 1 / 3], 2),
    // Raw 3-lobe Jinc: 3 lobes converted to support jinc_zeros[2].
    [FilterName.JINC]: unwindowed("Jinc", [], JINC_3),
    // Raw Sinc / SincFast are requested by name, so they aren't promoted to
    // Jinc and keep their 4-lobe support.
    [FilterName.SINC]: unwindowed("Sinc", [], 4),
    [FilterName.SINC_FAST]: unwindowed("SincFast", [], 4),
    // Default beta 6.5 (IM "filter:kaiser-beta").
    [FilterName.KAISER]: windowedJinc("Kaiser", [6.5], 1),
    // IM maps Welch to {Lanczos, Welch}; cylindrical Lanczos replaces both
    // functions by Jinc, so cylindrical Welch is Lanczos.
    [FilterName.WELCH]: jincJinc(JINC_3),
    // Parzen: B-spline cubic (B = 1, C = 0) window, first crossing 2.
    [FilterName.PARZEN]: windowedJinc("CubicBC", [1, 0], 2),
    [FilterName.BOHMAN]: windowedJinc("Bohman", [], 1),
    // Bartlett: triangle window.
    [FilterName.BARTLETT]: windowedJinc("Triangle", [], 1),
    [FilterName.LAGRANGE]: unwindowed("Lagrange", [], 2),
    [FilterName.LANCZOS]: jincJinc(JINC_3),
    [FilterName.LANCZOS_SHARP]: jincJinc(JINC_3, 0.9812505644269356),
    [FilterName.LANCZOS_2]: jincJinc(JINC_2),
    [FilterName.LANCZOS_2_SHARP]: jincJinc(JINC_2, 0.9549963639785485),
    // Like Welch: {Lanczos, Cosine}, so cylindrical Cosine is Lanczos.
    [FilterName.COSINE]: jincJinc(JINC_3),
    // Spline: cubic B-spline, B = 1, C = 0 (same as Cubic).
    [FilterName.SPLINE]: unwindowed("CubicBC", [1, 0], 2),
    // Lanczos blurred so that the working support is an integer (3).
    [FilterName.LANCZOS_RADIUS]: jincJinc(JINC_3, Math.floor(JINC_3) / JINC_3),
    [FilterName.CUBIC_SPLINE]: unwindowed("CubicSpline", [], 2),
  };
}
