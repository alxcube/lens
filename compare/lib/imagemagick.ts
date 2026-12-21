import { execFileSync } from "node:child_process";
import { relative } from "node:path";
import type { CompareCase } from "../cases";
import { referencePath, rootDir, sourceFiles } from "./paths";

/**
 * ImageMagick executable: $MAGICK, or `magick` from PATH.
 */
export const magickBinary = process.env.MAGICK || "magick";

/**
 * Returns first line of `magick -version`.
 */
export function magickVersion(): string {
  const output = execFileSync(magickBinary, ["-version"], { encoding: "utf8" });
  return output.split("\n")[0].trim();
}

/**
 * Builds the full ImageMagick argv (without the executable) for a case.
 * Paths are relative to the repository root (the command runs there).
 *
 * The tail prints the page geometry (output size and virtual offset), drops
 * the offset, and writes 8-bit non-premultiplied RGBA PNG with no gamma /
 * color profile chunks.
 *
 * @param compareCase
 */
export function buildMagickArgs(compareCase: CompareCase): string[] {
  const input = relative(rootDir, sourceFiles[compareCase.source]);
  const output = relative(rootDir, referencePath(compareCase.id));
  return [
    input,
    ...compareCase.magick,
    "-print",
    "%g\\n",
    "+repage",
    "-depth",
    "8",
    "-strip",
    `PNG32:${output}`,
  ];
}

/**
 * Runs ImageMagick for a case, writes its reference image and returns the
 * printed page geometry.
 *
 * @param compareCase
 */
export function runMagick(compareCase: CompareCase): string {
  const output = execFileSync(magickBinary, buildMagickArgs(compareCase), {
    cwd: rootDir,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "inherit"],
  });
  return output.trim();
}
