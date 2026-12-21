import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { cases } from "./cases";
import { compareBackend } from "./lib/backend";
import { readManifest } from "./lib/manifest";
import { referencePath } from "./lib/paths";
import { formatMetricsRow, saveCaseResult } from "./lib/report";
import { runCase } from "./lib/runCase";

const manifest = readManifest();

// COMPARE_STRICT=1 holds every case to the default tolerance, ignoring its
// known deviations: shows what still differs from ImageMagick.
const strict = process.env.COMPARE_STRICT === "1";

describe(`Lens (${compareBackend}) vs ImageMagick`, () => {
  for (const compareCase of cases) {
    const hasReference = existsSync(referencePath(compareCase.id));
    // Cases without a reference are skipped: run `npm run compare:generate`.
    it.skipIf(!hasReference)(compareCase.id, async () => {
      const result = await runCase(
        compareCase,
        manifest.cases[compareCase.id],
        strict
      );
      saveCaseResult(result);
      expect(result.failures, formatMetricsRow(result)).toEqual([]);
    });
  }
});
