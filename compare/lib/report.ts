import {
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { join, relative } from "node:path";
import type { GpuFallbackReason } from "../../src";
import type { CompareGpuSettings, CompareTolerance } from "../cases";
import type { CompareMetrics } from "./metrics";
import { reportDir } from "./paths";

/**
 * Directory of per-case JSON results.
 */
const resultsDir = join(reportDir, "results");

/**
 * Directory of Lens output and diff images.
 */
export const reportImagesDir = join(reportDir, "images");

/**
 * Result of one compare case, as shown in the report.
 */
export interface CaseResult {
  id: string;
  description: string;
  status: "pass" | "fail" | "error";
  /**
   * Failed checks (tolerances, size, offset) or the error message.
   */
  failures: string[];
  tolerance: CompareTolerance;
  /**
   * Backend asked for (the run's), the one Lens ran on and why it fell back
   * to CPU, if it did.
   */
  backend: {
    requested: "cpu" | "gpu";
    ran?: "cpu" | "gpu";
    fallbackReason?: GpuFallbackReason;
    expectedFallback?: CompareGpuSettings["expectedFallback"];
    /**
     * WebGPU adapter (GPU runs).
     */
    adapter?: string;
  };
  /**
   * GPU runs: the GPU result compared with the CPU result of the same case.
   */
  gpuVsCpu?: CompareMetrics;
  /**
   * Known deviations that loosened the tolerance.
   */
  knownDeviations: { id: string; reason: string }[];
  metrics?: CompareMetrics;
  imageMagick: { size: string; offset: string };
  lens?: { size: string; offset: string; durationMs: number };
  /**
   * Image paths, absolute.
   */
  images: {
    source: string;
    reference: string;
    lens?: string;
    diff?: string;
    absDiff?: string;
  };
  magickCommand: string[];
}

/**
 * Empties the report directory.
 */
export function resetReport(): void {
  rmSync(reportDir, { recursive: true, force: true });
  mkdirSync(resultsDir, { recursive: true });
  mkdirSync(reportImagesDir, { recursive: true });
}

/**
 * Stores a case result for the report.
 *
 * @param result
 */
export function saveCaseResult(result: CaseResult): void {
  mkdirSync(resultsDir, { recursive: true });
  writeFileSync(
    join(resultsDir, `${result.id}.json`),
    JSON.stringify(
      result,
      (_, value) => (value === Infinity ? "Infinity" : value),
      2
    )
  );
}

/**
 * Reads all stored case results.
 */
function readCaseResults(): CaseResult[] {
  let files: string[];
  try {
    files = readdirSync(resultsDir).filter((f) => f.endsWith(".json"));
  } catch {
    return [];
  }
  return files.map(
    (f) =>
      JSON.parse(readFileSync(join(resultsDir, f), "utf8"), (_, value) =>
        value === "Infinity" ? Infinity : value
      ) as CaseResult
  );
}

const statusRank = { error: 0, fail: 1, pass: 2 };

/**
 * Sorts results worst first: errors, failures, then by mismatch ratio
 * (descending) and PSNR (ascending).
 *
 * @param results
 */
function sortWorstFirst(results: CaseResult[]): CaseResult[] {
  return [...results].sort(
    (a, b) =>
      statusRank[a.status] - statusRank[b.status] ||
      (b.metrics?.mismatchRatio ?? 1) - (a.metrics?.mismatchRatio ?? 1) ||
      (a.metrics?.psnr ?? 0) - (b.metrics?.psnr ?? 0)
  );
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatPercent(ratio: number): string {
  return `${(ratio * 100).toFixed(3)}%`;
}

function formatPsnr(psnr: number): string {
  return Number.isFinite(psnr) ? `${psnr.toFixed(2)} dB` : "∞";
}

/**
 * Formats metrics as a plain-text table row (used for console output too).
 *
 * @param result
 */
export function formatMetricsRow(result: CaseResult): string {
  const m = result.metrics;
  if (!m) {
    return `${result.id}  ${result.status}  ${result.failures.join("; ")}`;
  }
  return [
    result.id,
    result.status,
    backendLabel(result),
    formatPercent(m.mismatchRatio),
    m.maxChannelDiff.join("/"),
    m.rmse.toFixed(3),
    formatPsnr(m.psnr),
  ].join("  ");
}

/**
 * Backend the case ran on, with the fallback reason if it ran on CPU after
 * asking for the GPU: "gpu", "cpu", "cpu (fallback: reason)".
 *
 * @param result
 */
function backendLabel(result: CaseResult): string {
  const { requested, ran, fallbackReason } = result.backend;
  if (!ran) {
    return requested;
  }
  return fallbackReason ? `${ran} (fallback: ${fallbackReason})` : ran;
}

function image(path: string | undefined, label: string): string {
  if (!path) {
    return `<td class="img"><span class="none">—</span></td>`;
  }
  const src = escapeHtml(relative(reportDir, path));
  return `<td class="img"><a href="${src}"><img src="${src}" alt="${label}"></a></td>`;
}

/**
 * Writes report/index.html and report/metrics.md from stored results.
 */
export function writeReport(): { html: string; markdown: string } | undefined {
  const results = sortWorstFirst(readCaseResults());
  if (results.length === 0) {
    return undefined;
  }
  const counts = { pass: 0, fail: 0, error: 0 };
  results.forEach((r) => counts[r.status]++);
  const backend = results[0].backend.requested;
  const adapter = results.find((r) => r.backend.adapter)?.backend.adapter;
  const fallbacks = results.filter((r) => r.backend.fallbackReason);
  const title =
    backend === "gpu"
      ? "Lens (GPU backend) vs ImageMagick"
      : "Lens vs ImageMagick";
  const backendSummary =
    backend === "gpu"
      ? `<div class="summary">Backend: <b>GPU</b>${adapter ? ` (${escapeHtml(adapter)})` : ""}. ${
          results.length - fallbacks.length
        } cases ran on GPU, ${fallbacks.length} fell back to CPU${
          fallbacks.length
            ? `: ${fallbacks.map((r) => `${escapeHtml(r.id)} (${escapeHtml(r.backend.fallbackReason ?? "")})`).join(", ")}`
            : ""
        }. Tolerances are the CPU ones plus the GPU deviations listed below.</div>`
      : `<div class="summary">Backend: <b>CPU</b>.</div>`;

  const rows = results
    .map((r) => {
      const m = r.metrics;
      const t = r.tolerance;
      const metrics = m
        ? `<table class="metrics">
            <tr><th>mismatch</th><td>${formatPercent(m.mismatchRatio)} (${m.mismatchedPixels} px)</td><td class="tol">≤ ${formatPercent(t.maxMismatchRatio)}</td></tr>
            <tr><th>max diff r/g/b/a</th><td>${m.maxChannelDiff.join(" / ")}</td><td class="tol">≤ ${t.maxChannelDiff}</td></tr>
            <tr><th>RMSE</th><td>${m.rmse.toFixed(3)}</td><td></td></tr>
            <tr><th>PSNR</th><td>${formatPsnr(m.psnr)}</td><td class="tol">≥ ${t.minPsnr} dB</td></tr>
          </table>`
        : "";
      const failures = r.failures.length
        ? `<ul class="failures">${r.failures.map((f) => `<li>${escapeHtml(f)}</li>`).join("")}</ul>`
        : "";
      const known = r.knownDeviations.length
        ? `<ul class="known">${r.knownDeviations.map((k) => `<li title="${escapeHtml(k.reason)}">known: ${escapeHtml(k.id)}</li>`).join("")}</ul>`
        : "";
      const fallback = r.backend.fallbackReason
        ? `<div class="fallback">ran on CPU: ${escapeHtml(r.backend.fallbackReason)}${
            r.backend.expectedFallback
              ? ` (expected: ${escapeHtml(r.backend.expectedFallback.why)})`
              : ""
          }</div>`
        : "";
      const gpuVsCpu = r.gpuVsCpu
        ? `<table class="metrics"><caption>GPU vs CPU Lens</caption>
            <tr><th>mismatch</th><td>${formatPercent(r.gpuVsCpu.mismatchRatio)} (${r.gpuVsCpu.mismatchedPixels} px)</td></tr>
            <tr><th>max diff r/g/b/a</th><td>${r.gpuVsCpu.maxChannelDiff.join(" / ")}</td></tr>
            <tr><th>PSNR</th><td>${formatPsnr(r.gpuVsCpu.psnr)}</td></tr>
          </table>`
        : "";
      const sizes =
        `backend: <b>${escapeHtml(backendLabel(r))}</b><br>` +
        `IM ${escapeHtml(r.imageMagick.size)} @ ${escapeHtml(r.imageMagick.offset)}` +
        (r.lens
          ? `<br>Lens ${escapeHtml(r.lens.size)} @ ${escapeHtml(r.lens.offset)}, ${r.lens.durationMs} ms`
          : "");
      const rowClass =
        r.status === "pass" && r.knownDeviations.length
          ? "pass with-known"
          : r.status;
      const statusText =
        rowClass === "pass with-known" ? "pass (known deviations)" : r.status;
      return `<tr class="${rowClass}">
        <td class="case"><div class="id">${escapeHtml(r.id)}</div>
          <div class="status">${statusText}</div>
          <div class="desc">${escapeHtml(r.description)}</div>
          <div class="sizes">${sizes}</div>${fallback}
          <details><summary>magick command</summary><code>${escapeHtml(r.magickCommand.join(" "))}</code></details>
        </td>
        ${image(r.images.source, "source")}
        ${image(r.images.reference, "ImageMagick")}
        ${image(r.images.lens, "Lens")}
        ${image(r.images.diff, "pixelmatch diff")}
        ${image(r.images.absDiff, "abs diff x8")}
        <td>${metrics}${gpuVsCpu}${failures}${known}</td>
      </tr>`;
    })
    .join("\n");

  const deviationList = new Map<string, string>();
  results.forEach((r) =>
    r.knownDeviations.forEach((k) => deviationList.set(k.id, k.reason))
  );
  const deviations = deviationList.size
    ? `<details open><summary>Known deviations (tolerances loosened; run with COMPARE_STRICT=1 to ignore them)</summary><dl class="deviations">${[
        ...deviationList,
      ]
        .map(
          ([id, reason]) =>
            `<dt>${escapeHtml(id)}</dt><dd>${escapeHtml(reason)}</dd>`
        )
        .join("")}</dl></details>`
    : "";
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${title}</title>
<style>
  body { font: 13px/1.4 system-ui, sans-serif; margin: 16px; color: #222; }
  h1 { font-size: 20px; margin: 0 0 4px; }
  .summary { margin-bottom: 12px; }
  table.cases { border-collapse: collapse; }
  table.cases > thead th { position: sticky; top: 0; background: #fff; text-align: left; padding: 6px; border-bottom: 2px solid #999; }
  table.cases > tbody > tr > td { border-bottom: 1px solid #ddd; padding: 6px; vertical-align: top; }
  tr.fail > td.case, tr.error > td.case { border-left: 4px solid #d33; }
  tr.pass > td.case { border-left: 4px solid #3a3; }
  .id { font-weight: 600; font-family: ui-monospace, monospace; }
  .status { text-transform: uppercase; font-size: 11px; font-weight: 700; }
  tr.fail .status, tr.error .status { color: #d33; }
  tr.pass .status { color: #3a3; }
  tr.with-known > td.case { border-left-color: #e90; }
  tr.with-known .status { color: #a60; }
  .desc, .sizes { max-width: 260px; color: #555; }
  code { font-size: 11px; word-break: break-all; display: block; max-width: 260px; }
  td.img img {
    width: 192px; image-rendering: pixelated;
    background: repeating-conic-gradient(#ccc 0 25%, #fff 0 50%) 0 0 / 12px 12px;
  }
  .metrics th { text-align: left; font-weight: normal; color: #555; padding-right: 8px; }
  .metrics td { font-family: ui-monospace, monospace; padding-right: 8px; white-space: nowrap; }
  .metrics .tol { color: #888; }
  .fallback { color: #d33; font-weight: 600; max-width: 260px; }
  .metrics caption { text-align: left; color: #555; padding-top: 6px; }
  .failures { color: #d33; padding-left: 16px; max-width: 280px; }
  .known { color: #a60; padding-left: 16px; }
  .known li { cursor: help; }
  dl.deviations dt { font-family: ui-monospace, monospace; font-weight: 600; margin-top: 6px; }
  dl.deviations dd { margin-left: 16px; max-width: 900px; color: #555; }
</style>
</head>
<body>
<h1>${title}</h1>
${backendSummary}
<div class="summary">${results.length} cases: ${counts.pass} pass (${results.filter((r) => r.status === "pass" && r.knownDeviations.length).length} of them only with known deviations), ${counts.fail} fail, ${counts.error} error. Sorted worst first. Images are scaled to 192 px wide; click to open.</div>
${deviations}
<table class="cases">
<thead><tr><th>case</th><th>source</th><th>ImageMagick</th><th>Lens</th><th>pixelmatch diff</th><th>|diff| ×8</th><th>metrics</th></tr></thead>
<tbody>
${rows}
</tbody>
</table>
</body>
</html>
`;
  const markdown =
    `Backend: ${backend}${adapter ? ` (${adapter})` : ""}\n\n` +
    "| case | status | backend | mismatch | max diff r/g/b/a | RMSE | PSNR | known deviations |" +
    (backend === "gpu" ? " GPU vs CPU max diff |\n" : "\n") +
    "|---|---|---|---|---|---|---|---|" +
    (backend === "gpu" ? "---|\n" : "\n") +
    results
      .map((r) => {
        const m = r.metrics;
        return m
          ? `| ${r.id} | ${r.status} | ${backendLabel(r)} | ${formatPercent(m.mismatchRatio)} | ${m.maxChannelDiff.join("/")} | ${m.rmse.toFixed(3)} | ${formatPsnr(m.psnr)} | ${r.knownDeviations.map((k) => k.id).join(", ")} |` +
              (backend === "gpu"
                ? ` ${r.gpuVsCpu?.maxChannelDiff.join("/") ?? ""} |`
                : "")
          : `| ${r.id} | ${r.status} | ${backendLabel(r)} | ${r.failures.join("; ").replace(/\|/g, "\\|")} | | | | |` +
              (backend === "gpu" ? " |" : "");
      })
      .join("\n") +
    "\n";
  const htmlPath = join(reportDir, "index.html");
  const mdPath = join(reportDir, "metrics.md");
  writeFileSync(htmlPath, html);
  writeFileSync(mdPath, markdown);
  return { html: htmlPath, markdown: mdPath };
}
