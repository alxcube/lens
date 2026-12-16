import { join } from "node:path";
import { distort } from "../../src";
import { type CompareCase, caseTolerance } from "../cases";
import type { ImageDataLike } from "../../src";
import { buildMagickArgs } from "./imagemagick";
import { parsePage, type ManifestEntry } from "./manifest";
import { compareImages } from "./metrics";
import { referencePath, sourceFiles } from "./paths";
import { type CaseResult, reportImagesDir } from "./report";
import { readPng, writePng } from "./png";

function offset(x: number, y: number): string {
  const sign = (n: number) => (n < 0 ? `${n}` : `+${n}`);
  return `${sign(x)}${sign(y)}`;
}

/**
 * Runs Lens for a case, compares the result with the ImageMagick reference,
 * writes report images and returns the result. Never throws for Lens errors:
 * they become an "error" result.
 *
 * @param compareCase
 * @param entry Manifest entry of the reference.
 * @param strict Ignore the case's known deviations.
 */
export async function runCase(
  compareCase: CompareCase,
  entry: ManifestEntry | undefined,
  strict = false
): Promise<CaseResult> {
  const tolerance = caseTolerance(compareCase, strict);
  const reference = readPng(referencePath(compareCase.id));
  const page = entry
    ? parsePage(entry.page)
    : { width: reference.width, height: reference.height, x: 0, y: 0 };
  const result: CaseResult = {
    id: compareCase.id,
    description: compareCase.description,
    status: "pass",
    failures: [],
    tolerance,
    knownDeviations: strict
      ? []
      : (compareCase.knownDeviations ?? []).map(({ id, reason }) => ({
          id,
          reason,
        })),
    imageMagick: {
      size: `${reference.width}x${reference.height}`,
      offset: offset(page.x, page.y),
    },
    images: {
      source: sourceFiles[compareCase.source],
      reference: referencePath(compareCase.id),
    },
    magickCommand: entry?.command ?? [
      "magick",
      ...buildMagickArgs(compareCase),
    ],
  };

  let lensImage: ImageDataLike;
  try {
    const source = readPng(sourceFiles[compareCase.source]);
    const lens = compareCase.lens;
    // Raw RGBA data goes to Lens's built-in ImageDataAdapter.
    const distorted =
      "mapper" in lens
        ? await distort(source, lens.mapper(), lens.options)
        : await distort(source, lens.distortion, lens.args, lens.options);
    lensImage = distorted.image.getResource();
    const viewport = distorted.image.getViewport();
    result.lens = {
      size: `${lensImage.width}x${lensImage.height}`,
      offset: offset(viewport.x1, viewport.y1),
      durationMs: distorted.duration,
    };
  } catch (e) {
    result.status = "error";
    result.failures.push(`Lens threw: ${e instanceof Error ? e.message : e}`);
    return result;
  }

  const lensPath = join(reportImagesDir, `${compareCase.id}-lens.png`);
  writePng(lensPath, lensImage);
  result.images.lens = lensPath;

  if (result.lens.offset !== result.imageMagick.offset) {
    result.failures.push(
      `offset: IM ${result.imageMagick.offset}, Lens ${result.lens.offset}`
    );
  }
  if (result.lens.size !== result.imageMagick.size) {
    result.failures.push(
      `size: IM ${result.imageMagick.size}, Lens ${result.lens.size}`
    );
    result.status = "fail";
    return result;
  }

  const { metrics, diff, absDiff } = compareImages(reference, {
    width: lensImage.width,
    height: lensImage.height,
    data: new Uint8ClampedArray(lensImage.data),
  });
  result.metrics = metrics;
  const diffPath = join(reportImagesDir, `${compareCase.id}-diff.png`);
  const absDiffPath = join(reportImagesDir, `${compareCase.id}-absdiff.png`);
  writePng(diffPath, diff);
  writePng(absDiffPath, absDiff);
  result.images.diff = diffPath;
  result.images.absDiff = absDiffPath;

  if (metrics.mismatchRatio > tolerance.maxMismatchRatio) {
    result.failures.push(
      `mismatch ${(metrics.mismatchRatio * 100).toFixed(3)}% > ${(tolerance.maxMismatchRatio * 100).toFixed(3)}%`
    );
  }
  const maxDiff = Math.max(...metrics.maxChannelDiff);
  if (maxDiff > tolerance.maxChannelDiff) {
    result.failures.push(
      `max channel diff ${maxDiff} > ${tolerance.maxChannelDiff}`
    );
  }
  if (metrics.psnr < tolerance.minPsnr) {
    result.failures.push(
      `PSNR ${metrics.psnr.toFixed(2)} dB < ${tolerance.minPsnr} dB`
    );
  }
  if (result.failures.length) {
    result.status = "fail";
  }
  return result;
}
