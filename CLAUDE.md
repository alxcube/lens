# CLAUDE.md

Lens (`@alxcube/lens`) is a TypeScript library for image distortions (every ImageMagick `-distort` method except Resize: affine, perspective, arc, polynomial, bilinear, barrel, polar, cylinder, Shepards…), ported from ImageMagick algorithms. It uses reverse pixel mapping, EWA (elliptical weighted average) resampling, and supersampling. It works in the browser and in Node.js out of the box: canvases in the browser, raw RGBA image data (`ImageDataAdapter`) anywhere. `@alxcube/lens-jimp` (`../lens-jimp`) supports Lens 2.0.x only and is not maintained for 2.1+: Jimp users pass `image.bitmap`. Docs: https://alxcube.github.io/lens (sources in `docs/`, VitePress).

## Commands

```bash
npm ci                    # install (node_modules is not committed); the dev toolchain needs Node >= 22.12 (the built library is ES2020 and runs on older Node)
npm run build             # prebuild regenerates src/version.ts, then tsc (typecheck only, noEmit) + vite lib build -> dist/, then check:syntax (es-check: bundles must be ES2020 syntax and APIs)
npm test                  # node unit tests, then browser tests (headless Chrome via Playwright)
npm run test:node         # vitest watch, excludes **/*.browser.*
npm run test:browser      # vitest in browser mode, only **/*.browser.spec.*
npx vitest --run spec/unit/pixel-mapper/distortions/arc/Arc.spec.ts   # single file
npm run lint              # eslint (flat config: eslint.config.js) + prettier --write (it rewrites files)
npm run lint:check        # eslint + prettier --check, no writes (what CI runs)
npm run compare           # Lens vs ImageMagick pixel comparison (compare/), report in compare/report/index.html
npm run compare -- --backend gpu  # the same on the WebGPU backend (Dawn in Node; lavapipe without a GPU), report in compare/report-gpu/
npm run compare:generate -- <id-filter>  # regenerate ImageMagick references (needs IM 7.1.2-38 `magick`; see compare/README.md)
npm run docs:dev          # local docs site
```

`npx tsc` is the typecheck. tsconfig covers `src`, `spec` and `compare`.

`npm run compare` is separate from `npm test`. It runs `compare/*.compare.ts` with `vitest.config.compare.ts` against committed ImageMagick references, so it doesn't need ImageMagick installed. Only `compare:generate` does.

Browser tests launch the installed Google Chrome (`channel: "chrome"` in `vitest.config.browser.ts`). Without Chrome, run `npx playwright install chromium` once and set `PLAYWRIGHT_CHANNEL=` (empty) to use Playwright's bundled Chromium.

## Layout

- `src/index.ts` re-exports every module. The public API is everything exported from there.
- `src/distort.ts` / `src/distortUnwrap.ts` are the top-level functions. They resolve `DistortionService` from the global `serviceContainer`.
- `src/serviceContainer.ts` builds the global DI container from per-module service providers.
- `src/version.ts` is **generated** by the `prebuild` script from `package.json`. Don't edit it by hand. Bump the version with `npm version <patch|minor|major|x.y.z>`: its `version` hook regenerates `src/version.ts` and stages it, so it lands in the version commit (CI fails on a stale file).
- `spec/` holds tests. `spec/unit/**` mirrors `src/**`, `spec/mock/` holds fakes (each fake has its own spec), `spec/fixtures/` holds test data, and `spec/testServiceContainer.ts` is a child container with fakes registered.
- `compare/` is the Lens vs ImageMagick fidelity tool: case definitions, sources, committed IM references, and the vitest runner (see `compare/README.md`).
- `docs/` is the VitePress site (`guide/`, `api/`, `examples/`, `api/changelog.md`). It's deployed to GitHub Pages by `.github/workflows/deploy.yml` on push to `master`.
- `.github/workflows/ci.yml` is CI for pushes and PRs to `master` / `v2.2`: on Node 26 (the same as `deploy.yml`; keep them in step) it runs `npm ci`, `npx tsc`, `npm run lint:check`, `npm test` (browser tests use the runner's Google Chrome; if an image drops it, add `npx playwright install --with-deps chromium` and `PLAYWRIGHT_CHANNEL: ""`), `npm run build`, `git diff --exit-code` (catches a stale generated `src/version.ts`), `npm run compare` (the report is uploaded as the `compare-report` artifact), `npm run compare -- --backend gpu` (`compare-report-gpu`) and `npm run docs:build`. GPU specs and the GPU compare run on Dawn over Mesa lavapipe (`mesa-vulkan-drivers`, `VK_ICD_FILENAMES`), browser GPU specs on Chrome's SwiftShader; `LENS_GPU_TESTS=require` makes a missing adapter fail instead of skipping. Node unit tests also run on Node 22 and 24 (GPU specs off there). Keep it in step with the pre-PR checklist below.

## Architecture

The pipeline is `DistortionService` → `DistortionController` → `DistortionProcessor`:

1. `DistortionService` normalises arguments. It wraps the image in an `ImageAdapter` (via `ImageAdapterResolver`), builds a `ReversePixelMapper` (by distortion name + args via `ReversePixelMapperResolver`, or uses a given instance), parses colors (`ColorStringParser`), applies the virtual pixel decorator, and picks a `ColorResampler` (point/interpolated vs EWA).
2. `DistortionController` resolves the output viewport (`output-viewport-strategy`: source / bestFit / user-provided), creates the target image, and wraps it in `VirtualViewportProxy`.
3. The `DistortionProcessor` (`ReversePixelMappingProcessor`, decorated by `SuperSamplingProxy` / `RepageProxy`) iterates the output pixels. It's async, yields every `asyncTimeout` ms, and supports `AbortSignal`.

Modules (`src/<module>/`), each with an `index.ts` barrel and usually a `<module>Provider.ts`:

- `pixel-mapper`: `ReversePixelMapper` interfaces (+ `BestFit…`, `Ewa…` capability interfaces with `is…` type guards). Concrete distortions live in `distortions/{affine,arc,barrel,bilinear,cylinder,perspective,polar,polynomial,shepards}`, each as a class plus a `…Factory` (a factory may return another mapper class, e.g. SRT and RigidAffine return `Affine`). Mapper options that IM passes as `-define` (e.g. `shepards:power`) are constructor arguments of the mapper class, not extra distortion args. Names are in the `Distortion` enum.
- `color-resampler`: point resampler and EWA resampler.
- `resample-filter`, `weighting-function`: EWA filters, presets, weighting functions (Box, CubicBC).
- `color-interpolator`: interpolation methods (average, integer, background…).
- `pixel-accessor`: pixel access, `Viewport`, virtual pixel methods (decorators in `virtual-pixel-decorator/`).
- `image-adapter`: `ImageAdapter` abstraction. Built-in adapters: `Canvas` (browser, HTMLCanvasElement/OffscreenCanvas) and `ImageDataAdapter` (isomorphic, raw straight RGBA `{ width, height, data }`: ImageData, sharp raw, pngjs, Jimp bitmap; matched by `isImageDataLike()`). Both factories are registered by default, Canvas first.
- `output-viewport-strategy`, `color-string-parser`, `exception` (all errors extend `LensException`), `pool`, `service-container`, `types` (`Color`, `Point`), `utils`.

### DI conventions

- `service-container`: `ServiceContainer<TypesMap>` with `register` (instance or factory `(c) => …`), `resolve`, `backup`/`restore`, `createChild`. Every service key must be declared in `src/service-container/TypesMap.ts`.
- Each module exposes a `ServiceProvider` (`register(container)`, marked `@internal`) that gets added to the list in `src/serviceContainer.ts`.
- Extensible registries are `Pool`s (`BasePool`): keyed collections such as `ReversePixelMapperFactoriesPool`, `ImageAdapterFactoriesPool`, `ColorResamplerFactoriesPool`, `ResampleFilterPresetsPool`, `WeightingFunctionFactoriesPool`, `ColorStringParsersPool`, `OutputViewportStrategiesPool`. Typed keys come from a `…KeyMap` interface that users extend through declaration merging (see `spec/testServiceContainer.ts`). `GetReversePixelMapperFactoryArgs<K>` infers the distortion args type from the key.
- Classes take dependencies through the constructor (`private readonly …`). Interfaces and implementations are separate files (`Foo.ts` interface, `BaseFoo.ts` default implementation, `FooFactory.ts`, `FooResolver.ts`). Runtime type guards are `isFoo()` functions next to the interface.

### Adding a new distortion

1. Add `src/pixel-mapper/distortions/<name>/` with a class implementing `ReversePixelMapper` (optionally BestFit/Ewa) and a `<Name>Factory`. Add an `index.ts` and re-export it from `distortions/index.ts`.
2. Add the name to the `Distortion` enum, the key to `ReversePixelMapperFactoriesPoolKeyMap`, and the registration in `pixelMappingProvider.ts`.
3. Add specs under `spec/unit/pixel-mapper/distortions/<name>/`, and docs in `docs/guide/distortions` + `docs/api`.

## Code style

- TypeScript strict, ES2020, ESM (`"type": "module"`). `verbatimModuleSyntax` is on, so type-only imports **must** use `import type` / inline `type` specifiers.
- Imports inside `src` go through module barrels (`"../pixel-accessor"`), not deep files, except in providers. Specs import from `"../../src"` (the root index).
- Prettier: 2 spaces, double quotes, semicolons, trailing commas `es5`, width 80.
- Every exported symbol has a JSDoc comment (the docs and the `.d.ts` rely on it). Use `@internal` for non-public things.
- Algorithms follow ImageMagick (`distort.c`, `resample.c`). Keep variable names and comments that reference the IM originals. `NOTICE` holds the ImageMagick attribution.
- Shared IM helpers already exist; don't redefine them locally. `MAGICK_EPSILON` (IM `MagickEpsilon`, 1e-12) and `MAXIMUM_VALUE` are in `src/constants.ts`; `perceptibleReciprocal()` (IM `MagickSafeReciprocal()`), `degreesToRadians()`, `LeastSquares`, `gaussJordanElimination()` are in `src/utils`. Use `MAGICK_EPSILON` wherever the IM code uses `MagickEpsilon` (not `EPSILON`, which is `Number.EPSILON`). If a new IM helper is needed by more than one module, add it to `src/utils` once.
- Tests use vitest (`describe`/`it`/`expect`, imported explicitly from `"vitest"`). Tests that need real canvas/DOM go into `*.browser.spec.ts` files.

### Performance in pixel loops

Code that runs per output pixel or per source pixel (reverse mappers' `reverseMap` / `getPartialDerivatives` / `getValidity`, resamplers, interpolators, virtual pixel decorators, image adapters' `getPixelColor` / `setPixelColor`, the EWA scan) is the hot path. In the past, replacing `slice` / `set` with index access made distortions up to 10x faster on large images. Rules:

- Access pixel data and colors by index (`data[offset + 1]`, `color[2]`). No `slice`, `subarray`, `set`, `Array.from`, `map` / `reduce` / `forEach`, spread or `concat` in these paths.
- Don't allocate per pixel: no new arrays or objects for intermediate values (neighbourhoods, weights, coefficients). Precompute in the constructor or factory, or reuse module-level buffers (see `readAlphaWeighted` in `color-interpolator/alphaWeighting.ts`), and document that the buffer is reused.
- Returning a new `Color` / `[u, v]` tuple from `getPixelColor` / `reverseMap` is the existing contract and is fine; don't add more allocations on top of it.
- Lookup tables and anything depending only on the distortion arguments or filter belong in setup code, not in the loop.
- When changing hot-path code, measure before and after on a ~1024 px image (`ImageDataAdapter` in Node, best of 3 runs, as in commit `7b2da13`) and put the numbers in the commit message.

## Workflow

- Branches: `master` is the released 2.2.x line (2.2.0 merged `v2.2` into it): fixes and features go there, through feature branches cut from `master`. `v2.2` is the finished GPU development branch, kept only for history. `v2.0` (cut from `master` at 2.0.2) is the 2.0.x maintenance branch: 2.0.x patch releases are made from it, and it never receives 2.1+ code.
- One feature (or one coherent group of features) per branch and PR. Don't mix dependency/tooling changes or mass reformatting with feature work.
- Porting from ImageMagick: work from the actual IM source (`MagickCore/distort.c`, `resample.c`, `resize.c`, `pixel.c` for interpolation), not from memory. Match IM semantics, argument order and defaults. Note deliberate deviations in JSDoc and in the docs.
- Deliberate deviation: where IM silently substitutes another method for invalid input (e.g. falling back to Affine when Perspective or Bilinear get fewer than 4 control points), Lens throws (`InvalidArgumentsLength` / `InvalidArgument`) instead. The user decides on a fallback. Don't port such fallbacks, and don't treat a Lens error there as a bug. This covers substituting a *method*. Running the same method on another backend (the planned GPU mode falling back to CPU) is allowed, as long as the result reports it (`result.backend`, `result.fallbackReason`).
- Every feature PR ships with:
  - unit specs under `spec/unit/**` (browser specs if it needs a real canvas);
  - docs for that feature: a page or section in `docs/guide/distortions` and/or `docs/api`, entries in `docs/guide/supported-imagemagick-features.md` and `docs/guide/cheatsheet.md`, and the sidebar in `docs/.vitepress/config.ts` if a page is added;
  - for a new distortion: an example in `docs/examples/<distortion>/`, following the existing ones (`affine/`, `arc/`, `perspective/`, `polynomial/`), linked from `docs/examples/index.md`;
  - a `docs/api/changelog.md` entry;
  - removal of the corresponding commented-out `// TODO: implement` stub in the enums (`InterpolationMethod`, `FilterName`, etc.).
  - for every new distortion, interpolation method or resample filter: compare cases in `compare/cases/` and their regenerated references (`npm run compare:generate -- <id>`, pinned IM version). Lens vs IM differences go into `KNOWN_DEVIATIONS` with a reason; don't hide them behind loose tolerances. See `compare/README.md`.
- Before opening a PR, `npm run build`, `npm run lint`, `npx tsc`, `npm test`, `npm run compare`, `npm run compare -- --backend gpu` and `npm run docs:build` must pass. A fix that removes a known deviation also removes it from the affected cases in `compare/cases/`.
- Docs follow behaviour, not just features. A bug fix or default change that alters documented behaviour (a value, a default, how an option works) updates the affected docs pages in the same PR, not only the changelog. Search `docs/` for the changed option or value.
- Behaviour changes for users upgrading from 2.0.x (changed defaults, different output for the same call, e.g. Bilinear becoming the default interpolation) get a note with the way to restore the old behaviour in the 2.0 → 2.1 upgrade guide `docs/guide/upgrade-to-v2.1.md` (create it, plus a sidebar link, with the first such change), and are marked as behaviour changes in the changelog.
- The public API is everything exported from `src/index.ts`. Treat changes to it as semver-relevant and call them out in the PR.
- A fix for behaviour that already exists in the released 2.0.x line (a bug, not a new feature) also gets a row in `BACKPORTS.md` in the same PR, so it can be backported to the next 2.0.x patch release from `v2.0`. Fixes for 2.1-only code don't go there.
- Roadmap (done: dependency update, compare tool, `ImageDataAdapter`, IM fidelity fixes, interpolation methods, resample filters, all IM distortions except Resize, which needs a pipeline change and is documented as unsupported, IM page offset semantics, CI, 2.0.2 release with the `BACKPORTS.md` fixes, lens-jimp limited to Lens 2.0.x, 3.0.1 on its branch `v3.0.x`, docs rewrite and home page, 2.1.0 release, lens-playground updated for 2.1, CI on `v2.0`, `GridMapper` (table-of-places mapper, CPU and GPU) and `prepareGpu()` in 2.3.0):
  1. GPU mode, released in 2.2.0 (built on the `v2.2` branch). Sessions in order: 0. spike and skeleton (go/no-go on benchmark numbers); 1. mappers; 2. interpolation and virtual pixels; 3. EWA and filters; 4. output scaling, tiling, device loss, `"auto"`; 5. compare `--backend gpu`, CI, docs. Built in, not a separate package. Agreed design:
     - Option `backend: "cpu" | "gpu" | "auto"`, default `"cpu"`; optional `gpu` (a `GPU` or `GPUDevice`, e.g. from the `webgpu` package in Node, no new dependency). `DistortionResult` gets `backend` and `fallbackReason`.
     - `"gpu"` runs on CPU when WebGPU or an adapter is missing, and for custom mappers without WGSL (`fallbackReason: "unsupported-mapper"`). `"auto"` (picks by image size) only after the spike gives numbers.
     - WebGPU compute only (WebGL2 maybe later), exported from the subpath `@alxcube/lens/gpu` so CPU-only bundles don't carry it.
     - `GpuDistortionProcessor` replaces `DistortionProcessor`; viewport, best fit, offsets and output scaling stay on CPU and shared. Each built-in mapper, virtual pixel method, interpolator and EWA filter (weight LUT, as IM's WLUT) gets a WGSL snippet with a fixed signature; shaders are composed per combination and pipelines cached. Manual texel fetch, no hardware sampler (its bilinear fraction is ~8 bits). Adapters get an optional bulk RGBA read/write capability; the others go through the pixel accessor. Tiled dispatches (buffer limits, watchdog on heavy EWA).
     - f32 on GPU vs f64 on CPU: GPU output is compared to IM with a tolerance; `npm run compare -- --backend gpu` runs in Node.js on Dawn (CI: lavapipe); GPU-only differences are `gpu-*` entries in `KNOWN_DEVIATIONS`, set per case in `gpu.knownDeviations`.
     - Phases: 0. spike (Affine, point, bilinear, Edge; measure including upload and readback); 1. all mappers, interpolators, virtual pixel methods; 2. EWA and filters; 3. output scaling, compare/CI, docs.

## Notes

- `build.target` in `vite.config.ts` pins the minimum supported browsers, the same as Lens 2.0 (documented in `docs/guide/getting-started.md`, "Browser support"). Changing it is a compatibility change: update the docs and changelog with it. `npm run check:syntax` (part of `build`) fails if the bundles use syntax or built-in APIs newer than ES2020; don't silence it by raising the ES level without that decision.
- `dist/` is git-ignored and built by `vite build` (ES + UMD bundles, `dist/types` from `unplugin-dts`, terser via `build.minify`, license banner).
- Changelog for releases: `docs/api/changelog.md`. Migration notes v1→v2: `docs/guide/migrate-from-v1.md`.
- Default branch: `master` (2.2.x line; the GitHub Pages docs deploy runs on push to it). 2.0.x maintenance branch: `v2.0`.
