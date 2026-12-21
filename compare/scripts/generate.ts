/**
 * Generates ImageMagick reference images for compare cases.
 *
 *   npm run compare:generate                  # all cases
 *   npm run compare:generate -- arc perspective-checker   # ids containing any filter
 *
 * Uses `magick` from PATH, or the executable in $MAGICK.
 */
import { filterCases } from "../cases";
import { buildMagickArgs, magickVersion, runMagick } from "../lib/imagemagick";
import { readManifest, writeManifest } from "../lib/manifest";

const filters = process.argv.slice(2);
const selected = filterCases(filters);
if (selected.length === 0) {
  console.error(`No compare cases match: ${filters.join(" ")}`);
  process.exit(1);
}

const version = magickVersion();
const manifest = readManifest();
if (manifest.imageMagick && manifest.imageMagick !== version) {
  console.warn(
    `WARNING: references are pinned to\n  ${manifest.imageMagick}\nbut this is\n  ${version}\n` +
      "Regenerating only some cases mixes versions; regenerate all of them (and say so in the PR)."
  );
}

for (const compareCase of selected) {
  const page = runMagick(compareCase);
  manifest.cases[compareCase.id] = {
    imageMagick: version,
    command: ["magick", ...buildMagickArgs(compareCase)],
    page,
  };
  console.log(`${compareCase.id}: ${page}`);
}

// The pinned version is the one that made all the references.
const versions = new Set(
  Object.values(manifest.cases).map((c) => c.imageMagick)
);
manifest.imageMagick = versions.size === 1 ? version : "mixed";
writeManifest(manifest);
console.log(`Generated ${selected.length} reference(s) with ${version}`);
