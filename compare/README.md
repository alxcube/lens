# Lens vs ImageMagick comparison

Pixel-by-pixel fidelity check of Lens distortions against ImageMagick. It runs
separately from the unit tests and doesn't need ImageMagick: the reference
images are committed.

```bash
npm run compare                    # compare all cases that have a reference
npm run compare -- --backend gpu   # the same cases on the WebGPU backend (Dawn in Node.js)
npm run compare -- -t perspective  # other arguments go to vitest (here: only matching cases)
COMPARE_STRICT=1 npm run compare   # ignore known deviations, hold every case to the default tolerance
npm run compare:generate           # regenerate all references (needs ImageMagick 7)
npm run compare:generate -- arc perspective-checker   # only cases whose id contains any of these
```

`npm run compare` writes a report to `compare/report/index.html` (git-ignored):
one row per case (source | ImageMagick | Lens | pixelmatch diff | |diff| ×8 |
metrics), sorted worst first, plus `compare/report/metrics.md` with the same
numbers as a Markdown table.

Only ImageMagick methods have cases. `GridMapper` (a table of places) is a Lens
extension with no ImageMagick equivalent: its accuracy is checked by unit specs
against analytic mappings instead (`spec/unit/pixel-mapper/distortions/grid/`).

## GPU backend (`--backend gpu`)

`npm run compare -- --backend gpu` runs every case with `backend: "gpu"` on the
WebGPU backend (`registerGpuBackend()` from `src/gpu`) and compares it with the
same ImageMagick references. It runs in Node.js with Dawn (the `webgpu`
devDependency); the report goes to `compare/report-gpu/`, next to the CPU
report. (The backend can also be set with `COMPARE_BACKEND=gpu` when running
vitest with `vitest.config.compare.ts` directly.)

- **Needs a WebGPU adapter.** Dawn uses Vulkan on Linux. Without a GPU, install
  Mesa's lavapipe (`mesa-vulkan-drivers`) and select it with
  `VK_ICD_FILENAMES=/usr/share/vulkan/icd.d/lvp_icd.json` (what CI does). Without
  an adapter every case errors: a GPU run never passes on CPU.
- **Fallbacks fail.** The report shows the backend each case ran on. A case that
  runs on CPU (`result.backend === "cpu"`) fails with its `fallbackReason`,
  unless the case expects exactly that fallback (`gpu.expectedFallback`, with
  why). No built-in case falls back today.
- **GPU vs CPU.** Each case also runs on CPU; the report shows the GPU vs CPU
  metrics next to GPU vs IM, which tells an f32 difference (the CPU matches IM)
  from a difference both backends share.
- **Tolerances.** The CPU tolerance of a case (default plus its known
  deviations) applies, loosened only by the case's GPU-only settings:
  `gpu.knownDeviations` (entries in `KNOWN_DEVIATIONS` whose id starts with
  `gpu-`, each with what differs, why, and the measured numbers) and, rarely,
  `gpu.tolerance` (with a comment that gives the numbers). They never change the
  CPU run. Before adding one, check the GPU vs CPU metrics: a difference beyond
  f32 rounding of an otherwise matching case is a GPU bug, not a deviation.

Current GPU deviations (f32 on the GPU vs f64 on the CPU; the same on an NVIDIA
GPU and on lavapipe):

| deviation | cases | measured (GPU vs IM) |
|---|---|---|
| `gpu-f32-nearest-flip` | `interpolate-nearest-affine-gradient-zoom-transparent`, `shepards-checker-4points-power8-point-viewport` | coordinates within f32 rounding of a pixel edge pick the neighbouring pixel: 2 px / max 2 levels; Shepards 34 px along a checker edge (max 208, per-case tolerance) |
| `gpu-sinc-small-divisor` | `filter-sinc*-perspective-checker`, `filter-sinc*-affineprojection-gradient-minify` | windowless Sinc EWA divisors ~100x smaller than Lanczos amplify f32 error: 9-13 px, max 101 / 7 levels |
| `gpu-f32-horizon` | `perspective-checker-horizon-band-supersample-4` | pixels on the horizon line only: max 17 levels, PSNR 49.4 dB |

## Layout

- `cases/*.ts`: case definitions, one array per distortion, collected in `cases/index.ts`.
- `cases/helpers.ts`: default tolerance, known deviations, and helpers that build the
  matching Lens options and ImageMagick arguments.
- `sources/`: synthetic source images (`scripts/make-sources.ts` made them). The rose
  comes from `spec/fixtures/rose.png`.
- `references/`: ImageMagick outputs (`<id>.png`) and `manifest.json` (IM version,
  exact command and output page geometry per case). Committed.
- `lib/`: PNG I/O, metrics, report, and ImageMagick runner.
- `*.compare.ts`: vitest files, run by `vitest.config.compare.ts`.
- `scripts/compare.ts`: `npm run compare`; takes `--backend cpu|gpu` and passes the
  other arguments to vitest.

## How a case runs

- **Lens side:** the source PNG is decoded with `pngjs` into raw straight 8-bit RGBA
  (`{ width, height, data }`) and passed to `distort()` (with the case's distortion
  name and arguments, or with the reverse pixel mapper its `lens.mapper()` creates,
  for settings that arguments can't express), which wraps it in Lens's
  built-in `ImageDataAdapter`. No canvas, so there is no premultiplied alpha round
  trip. The adapter's `scale()` (used to scale supersampled output down) is an
  alpha-weighted box average, the same as IM `-scale`.
- **ImageMagick side:** `magick <source> <case.magick...> -print "%g\n" +repage -depth 8 -strip PNG32:<out>`.
  `-print` records the output size and virtual offset; Lens must reproduce both.
- **Metrics:** pixelmatch mismatch ratio (threshold 0.1, anti-aliased pixels
  counted), max absolute difference per channel, and RMSE / PSNR over RGBA. Max diff
  and RMSE compare colors premultiplied by alpha, because the color of a nearly
  transparent pixel is invisible and numerically unstable.
- **Tolerances:** `DEFAULT_TOLERANCE` allows only off-by-one rounding. A case that hits
  a known deviation (a real Lens vs IM difference that isn't fixed yet) lists it in
  `knownDeviations` and gets that deviation's looser tolerance. The report lists
  them. When a fix lands, remove the deviation (or tighten it) so the cases are held
  to the strict default again. `COMPARE_STRICT=1` shows where Lens stands without them.

## Adding a case

1. Add an object to the array in `cases/<distortion>.ts` (or a new file, collected in
   `cases/index.ts`). Use `resampling({...})` for the settings: it returns the Lens
   options and the matching IM arguments (`-alpha set -background … -mattecolor none
-virtual-pixel … -filter …` or `-filter Point -interpolate …`). Add the distortion
   with `imDistort(name, args, bestFit)` (`+distort` for best fit, matching Lens
   `viewport: "bestFit"`) and `imViewport(...)` for a user viewport.
2. Keep the IM side deterministic and explicit: no `Random` virtual pixels, no IM
   defaults that the Lens side doesn't set, no gamma or colorspace conversion.
3. Keep sources small (about 128 px) so `references/` stays small.
4. Run `npm run compare:generate -- <id>`, then `npm run compare`, and look at the report.
5. If Lens differs from IM, don't hide it: add or reuse an entry in
   `KNOWN_DEVIATIONS` with what differs and why, and reference it from the case.
6. Run `npm run compare -- --backend gpu` too. A GPU-only (f32) difference goes
   into `gpu.knownDeviations` of the case, never into its CPU tolerance.

## Regenerating references

References are pinned to **ImageMagick 7.1.2-38 Q16-HDRI** (see
`references/manifest.json`). Regenerate them only on purpose, never as part of a
normal run. Use the same version when you add cases. If you upgrade ImageMagick,
regenerate **all** references in one commit, check the report, and say so in the PR.
`compare:generate` warns when the installed version differs from the pinned one.

`magick` is taken from `PATH`, or set `MAGICK=/path/to/magick`. Without a system
install, the official AppImage from
<https://github.com/ImageMagick/ImageMagick/releases> works (Linux, no root):
`chmod +x ImageMagick-7.1.2-38-x86_64.AppImage` and symlink it as `magick`.
