import { affineCases } from "./affine";
import { affineProjectionCases } from "./affineProjection";
import { resampleFilterCases } from "./filters";
import { arcCases } from "./arc";
import { barrelCases } from "./barrel";
import { bilinearCases } from "./bilinear";
import { cylinderCases } from "./cylinder";
import { interpolationCases } from "./interpolation";
import { perspectiveCases } from "./perspective";
import { perspectiveProjectionCases } from "./perspectiveProjection";
import { polarCases } from "./polar";
import { polynomialCases } from "./polynomial";
import { rigidAffineCases } from "./rigidAffine";
import { scaleRotateTranslateCases } from "./scaleRotateTranslate";
import { shepardsCases } from "./shepards";
import type { CompareCase } from "./types";

export type {
  CompareCase,
  CompareGpuSettings,
  CompareTolerance,
  KnownDeviation,
} from "./types";
export {
  DEFAULT_TOLERANCE,
  KNOWN_DEVIATIONS,
  caseKnownDeviations,
  caseTolerance,
} from "./helpers";

/**
 * All compare cases.
 */
export const cases: CompareCase[] = [
  ...affineCases,
  ...affineProjectionCases,
  ...arcCases,
  ...perspectiveCases,
  ...perspectiveProjectionCases,
  ...polynomialCases,
  ...scaleRotateTranslateCases,
  ...rigidAffineCases,
  ...bilinearCases,
  ...barrelCases,
  ...polarCases,
  ...cylinderCases,
  ...shepardsCases,
  ...interpolationCases,
  ...resampleFilterCases,
];

const ids = new Set<string>();
for (const c of cases) {
  if (!/^[a-z0-9-]+$/.test(c.id)) {
    throw new Error(`Invalid compare case id "${c.id}"`);
  }
  if (ids.has(c.id)) {
    throw new Error(`Duplicate compare case id "${c.id}"`);
  }
  ids.add(c.id);
}

/**
 * Returns cases whose id matches any of the filters (substring match).
 * No filters means all cases.
 *
 * @param filters
 */
export function filterCases(filters: string[]): CompareCase[] {
  if (filters.length === 0) {
    return cases;
  }
  return cases.filter((c) => filters.some((f) => c.id.includes(f)));
}
