import { fileURLToPath } from "node:url";
import { join } from "node:path";

/**
 * Repository root.
 */
export const rootDir = fileURLToPath(new URL("../../", import.meta.url));

/**
 * compare/ directory.
 */
export const compareDir = join(rootDir, "compare");

/**
 * Source images of compare cases.
 */
export const sourcesDir = join(compareDir, "sources");

/**
 * Committed ImageMagick reference images and manifest.
 */
export const referencesDir = join(compareDir, "references");

/**
 * References manifest file.
 */
export const manifestPath = join(referencesDir, "manifest.json");

/**
 * Generated report (git-ignored): compare/report/, or compare/report-gpu/
 * for a run with `--backend gpu` (COMPARE_BACKEND=gpu), so both reports can
 * exist side by side.
 */
export const reportDir = join(
  compareDir,
  process.env.COMPARE_BACKEND === "gpu" ? "report-gpu" : "report"
);

/**
 * Source image files by name.
 */
export const sourceFiles = {
  rose: join(rootDir, "spec/fixtures/rose.png"),
  checker: join(sourcesDir, "checker.png"),
  gradient: join(sourcesDir, "gradient.png"),
} as const;

/**
 * Source image name.
 */
export type SourceName = keyof typeof sourceFiles;

/**
 * Returns reference image path of given case.
 *
 * @param id
 */
export function referencePath(id: string): string {
  return join(referencesDir, `${id}.png`);
}
