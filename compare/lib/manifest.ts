import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { manifestPath } from "./paths";

/**
 * Generation record of one reference image.
 */
export interface ManifestEntry {
  /**
   * `magick -version` first line of the ImageMagick that made the reference.
   */
  imageMagick: string;

  /**
   * Full command (argv, repo-relative paths) that made the reference.
   */
  command: string[];

  /**
   * ImageMagick page geometry of the result before +repage ("WxH+X+Y"),
   * i.e. the output size and virtual offset that Lens has to reproduce.
   */
  page: string;
}

/**
 * references/manifest.json contents.
 */
export interface Manifest {
  /**
   * ImageMagick version that the references are pinned to.
   */
  imageMagick: string;

  /**
   * Entries by case id.
   */
  cases: Record<string, ManifestEntry>;
}

/**
 * Reads the manifest, or returns an empty one.
 */
export function readManifest(): Manifest {
  if (!existsSync(manifestPath)) {
    return { imageMagick: "", cases: {} };
  }
  return JSON.parse(readFileSync(manifestPath, "utf8")) as Manifest;
}

/**
 * Writes the manifest with cases sorted by id.
 *
 * @param manifest
 */
export function writeManifest(manifest: Manifest): void {
  const sorted: Manifest = {
    imageMagick: manifest.imageMagick,
    cases: Object.fromEntries(
      Object.entries(manifest.cases).sort(([a], [b]) => a.localeCompare(b))
    ),
  };
  writeFileSync(manifestPath, JSON.stringify(sorted, null, 2) + "\n");
}

/**
 * Parses "WxH+X+Y" geometry.
 *
 * @param page
 */
export function parsePage(page: string): {
  width: number;
  height: number;
  x: number;
  y: number;
} {
  const match = /^(\d+)x(\d+)([+-]\d+)([+-]\d+)$/.exec(page.trim());
  if (!match) {
    throw new Error(`Can't parse page geometry "${page}"`);
  }
  return {
    width: Number(match[1]),
    height: Number(match[2]),
    x: Number(match[3]),
    y: Number(match[4]),
  };
}
