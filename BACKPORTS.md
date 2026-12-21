# Backport registry

Bugs found during 2.1 development that also affect the released 2.0.x line. Each one is fixed on `v2.1` and is to be
backported to a 2.0.x patch release from the `v2.0` branch (cut from `master` at tag `v2.0.2`).

How to use:

- When a fix on `v2.1` corrects behaviour that already exists in 2.0.x, add a row here in the same PR.
- New features, tooling changes and fixes for code that only exists on `v2.1` (e.g. `ImageDataAdapter`, the compare
  tool) don't go here.
- Fix commits on `v2.1` sit on top of the Prettier 3 reformat (`8a0ef28`), so cherry-picks onto `v2.0` will conflict
  on formatting. Port the change by hand, keep 2.0.x formatting, and add the spec from the fix commit.
- Some fix commits bundle several bugs. Backport per bug and keep the IDs below in the commit messages.
- When a bug is backported, set **Status** to the release and commit, e.g. `2.0.2 (abc1234)`.

## Released in 2.0.2

| ID | Bug (2.0.x behaviour) | User-visible effect | Fix on `v2.1` | Status |
| --- | --- | --- | --- | --- |
| BP-1 | `Polynomial` partial derivatives assign (`=`) instead of summing (`+=`) the terms, and `polyBasisDx` / `polyBasisDy` lack the derivative factors (`2x`, `3x²`, …) of IM 7 `poly_basis_dx/dy`. | Wrong EWA ellipse for every Polynomial order (only the last term counted, e.g. for order 1 `dux` was always 0): areas are over- or under-blurred, edge pixels differ. | `1d2ed5d` (`src/pixel-mapper/distortions/polynomial/Polynomial.ts`) | 2.0.2 (`b3dc81e`) |
| BP-2 | EWA scan skips the last scanline of the ellipse bounding parallelogram (`v < v2` instead of `v <= v2`) and uses a fractional scanline width (`2*uWidth+1` instead of `(ssize_t)(2*Uwidth)+1`). The LUT lookup lacks the `Q > -1` guard and uses `floor` instead of truncation. | Every EWA distortion: edges lose the filter's ringing on one side, so output differs from ImageMagick. | `1d2ed5d` (`src/color-resampler/EwaResampler.ts`) | 2.0.2 (`f2c901a`) |
| BP-3 | EWA falls back to interpolation only when a divisor is exactly `0`, not when it is `<= MagickEpsilon`. | At image edges where only the negative filter lobe covers opaque pixels: wrong or extreme colors instead of the interpolated fallback. | `1d2ed5d` (`src/color-resampler/EwaResampler.ts`) | 2.0.2 (`6c105d5`) |
| BP-4 | Partially valid pixels are blended with `matteColor` per channel (`blendColors`) instead of alpha-weighted like IM `CompositePixelInfoBlend`. Affects both the EWA and the point resampler. | A transparent matte color darkens the anti-aliased horizon band of Perspective / PerspectiveProjection. | `1d2ed5d` (new `src/color-resampler/compositeBlend.ts`, `EwaResampler.ts`, `PointResampler.ts`) | 2.0.2 (`0b22377`) |
| BP-5 | Cylindrical `Box` filter support is `0.5`; IM uses `sqrt(2)/2`. | `filter: "Box"`: the EWA ellipse often contains no pixel centres, so output pixels are lost or blocky. | `d80a544` (`src/resample-filter/resampleFilterProvider.ts`) | 2.0.2 (`2f0ee56`) |
| BP-6 | Filter `blur` isn't clamped; `0`, negative or `NaN` give `NaN` weights. IM clamps to `MagickEpsilon`. | Custom filter with `blur <= 0`: broken output (NaN colors). | `d80a544` (`src/resample-filter/BaseResampleFilter.ts`) | 2.0.2 (`62d4fe9`) |
| BP-7 | `HorizontalTileEdge` / `VerticalTileEdge` clamp both coordinates outside the image along the non-tiled axis (plain Edge) instead of continuing to tile the other axis. | Wrong virtual pixels above/below (or left/right of) the image with these methods. | `f2e0ee1` (`src/pixel-accessor/virtual-pixel-decorator/*TileEdgeVirtualPixel.ts`) | 2.0.2 (`2f713ad`) |
| BP-8 | `Gray` virtual pixel color is `floor(QuantumRange/2)` = 127; IM uses `QuantumRange/2` = 127.5. | Gray virtual pixels are one level darker than in ImageMagick. | `f2e0ee1` (`src/pixel-accessor/BaseVirtualPixelDecoratorApplicator.ts`) | 2.0.2 (`aaccc1d`) |
| BP-9 | `Canvas.isOffscreen()` compares `typeof OffscreenCanvas` with the value `undefined`, so the check is always true. | `ReferenceError` in environments without `OffscreenCanvas` (older browsers, some test environments). | `2f34632` (`src/image-adapter/Canvas.ts`) | 2.0.2 (`bab1887`) |
| BP-10 | `isPixelAccessorWithDimensions()` tests `typeof isPixelAccessor(obj)`, which is always truthy. | The type guard accepts objects that aren't pixel accessors. | `2f34632` (`src/pixel-accessor/PixelAccessorWithDimensions.ts`) | 2.0.2 (`11624c9`) |
| BP-11 | `BaseResampleFilter.getWeight()` skips the window function for `x < EPSILON` (treating it as 1). IM `GetResizeFilterWeight()` evaluates the window at every `x` and skips it only when the window support is below `MagickEpsilon` (or the window is Box). | Custom filter presets with a non-Box window whose value at 0 isn't 1 (e.g. a `CubicBC` window): the center pixel is over- or under-weighted. Built-in presets (Box windows) unaffected. | `5499bea` (`src/resample-filter/BaseResampleFilter.ts`) | 2.0.2 (`737d078`) |
| BP-12 | `filterWindowSupport` replaces the window support but keeps the preset `scale`; IM divides the window's first crossing by the window support, so `filter:win-support` rescales the window. | Custom filter presets with a non-Box window and `filterWindowSupport`: the window isn't stretched to the new support. | `5499bea` (`src/resample-filter/BaseResampleFilterResolver.ts`) | 2.0.2 (`76fa7f4`) |
| BP-13 | `perceptibleReciprocal()` uses `Number.EPSILON` (2.2e-16) as its threshold; IM `MagickSafeReciprocal()` (formerly `PerceptibleReciprocal()`) uses `MagickEpsilon` (1e-12). | `Affine` / `Perspective` (and their projection variants) with a near-singular matrix, `\|determinant\|` between 2.2e-16 and 1e-12: Lens inverts it where IM clamps. Very rare in practice. | `30e4c14` (`src/utils/perceptibleReciprocal.ts`, `src/constants.ts`) | 2.0.2 (`aa025a4`) |
| BP-14 | `ArcFactory` ignores the outer radius when exactly 3 arguments are given (the block also required `args[3]`), so `[angle, rotation, outerRadius]` behaves like `[angle, rotation]`. IM sets the outer radius and scales the radial size. | Arc with 3 arguments: the outer radius has no effect. | `bbef565` (`src/pixel-mapper/distortions/arc/ArcFactory.ts`) | 2.0.2 (`bb1c588`) |
| BP-15 | `ArcFactory` doesn't reject equal inner and outer radius (IM: "Inner and Outer Radius Are Equal"). | Arc with `outerRadius === innerRadius`: radial scale 0, degenerate output instead of an `InvalidArgument` error. | `bbef565` (`src/pixel-mapper/distortions/arc/ArcFactory.ts`) | 2.0.2 (`5fe999e`) |
| BP-16 | Polynomial order validation tests `order - 1.5 > EPSILON` without `fabs`, so non-integer orders below 1.5 (e.g. `1.2`) are accepted. IM `poly_number_terms()` uses `fabs(order - 1.5) > MagickEpsilon`. Arc angle/radius checks and the Arc partial-derivative guard also use `Number.EPSILON` instead of `MagickEpsilon`. | `Polynomial` with an order like `1.2`: accepted and truncated instead of rejected. Arc thresholds: only values between 2.2e-16 and 1e-12. | `bbef565` (`src/pixel-mapper/distortions/polynomial/Polynomial.ts`, `arc/ArcFactory.ts`, `arc/Arc.ts`) | 2.0.2 (`d82f763`) |
| BP-17 | `DistortionService` creates the reverse pixel mapper before applying `imageViewportOffset`, so `ReversePixelMapperFactory.create()` gets the source viewport without the offset (the offset is applied to the same object later). | Only custom factories that read `viewport.x1` / `y1` in `create()`: they see offset 0. Built-in 2.0 factories don't depend on the offset at creation time. On 2.1 `ScaleRotateTranslate` needs it for its default centre. | `98b94bf` + follow-up "Keep image adapter unchanged when the mapper factory throws" (`src/distortion-processing/DistortionService.ts`; backport both: the factory gets an offset copy of the viewport, the adapter is changed only after the mapper is created) | 2.0.2 (`0c05e09`) |
| BP-19 | `Perspective.getValidity()` tests the anti-aliased horizon band with `absR < absC6` / `absR < absC7`; IM `DistortImage()` uses `abs_r < abs_c6*output_scaling` / `abs_c7*output_scaling` (the division already had the scaling). | Perspective / PerspectiveProjection with supersampling (`outputScaling` > 1) and the horizon in view: when the dominant horizon coefficient is positive (image origin on the ground side), a band `outputScaling` times too wide gets matte color on the ground side and image color on the sky side. Without supersampling no difference. | `88779e1` (`src/pixel-mapper/distortions/perspective/Perspective.ts`) | 2.0.2 (`d75a99c`) |

## Released in 2.0.3

| ID | Bug (2.0.x behaviour) | User-visible effect | Fix on `master` | Status |
| --- | --- | --- | --- | --- |
| BP-21 | `colorResamplerProvider` registers `ColorResamplerFactoriesPool` lazily, inside the `ColorResamplerResolver` factory, behind a closure flag. `restore()` drops the pool binding (it wasn't in the backup), but the flag stays set, so the pool is never registered again. | `serviceContainer.backup()`, then a distortion (or a resolve of `ColorResamplerResolver`), then `restore()`: every later `distort()` throws `Service "ColorResamplerFactoriesPool" was not found`. Resolving the pool before the resolver throws the same error, and a pool registered by the user is replaced. | "BP-21: Register ColorResamplerFactoriesPool eagerly" (`src/color-resampler/colorResamplerProvider.ts`) | 2.0.3 (`e5ab0ba`) |

## Released in 2.0.4

| ID | Bug (2.0.x behaviour) | User-visible effect | Fix on `master` | Status |
| --- | --- | --- | --- | --- |
| BP-22 | `ReversePixelMappingProcessor` loops from `Math.floor(vp.x1)` to `Math.floor(vp.x2)` (and the same for y), while `VirtualViewportProxy` writes at `Math.floor(x - x1)`. With a fractional `x1` (or `y1`) every write lands one pixel (row) early. | A `viewport` with a fractional `x` / `y`, or `outputScaling` that makes the scaled origin fractional (e.g. `x` 1 with `outputScaling: 1.5`): the first pixel of each row is written at the end of the row above (wrapping for `ImageData`), the last column (row) stays transparent. | "BP-22: Fix fractional output viewport origin" (`src/distortion-processing/ReversePixelMappingProcessor.ts`, `src/image-adapter/VirtualViewportProxy.ts`) | 2.0.4 (`2704fbb`) |

## Released in 2.0.5

| ID | Bug (2.0.x behaviour) | User-visible effect | Fix on `v2.1` | Status |
| --- | --- | --- | --- | --- |
| BP-20 | `gaussJordanElimination()` follows the older IM routine, not IM 7.1.2: it divides by `perceptibleReciprocal(pivot)` (clamped below `MagickEpsilon`) instead of `1 / pivot`, takes the last of equal pivot candidates (`>=`) instead of the first, and swaps values by add/subtract, which loses the smaller value when magnitudes differ. | Systems with pivots below 1e-12 get wrong solutions; direct calls with non-symmetric matrices can fail or lose precision on row swaps; ties change the last bits. Least-squares distortions (Affine, Perspective, Bilinear, Polynomial) are rarely affected, as their normal matrices keep the largest value on the diagonal. | "BP-20: Match IM 7.1.2 GaussJordanElimination()" (`src/utils/gaussJordanElimination.ts`) | 2.0.5 (`06b832a`) |

## Pending

None.

Not backported on purpose:

- BP-18 (withdrawn): `PerspectiveFactory` throwing `InvalidArgumentsLength` for 1 to 3 control points is by design,
  not a bug. Lens doesn't silently switch to Affine as ImageMagick does; users who want that fall back themselves.
  `v2.1` was changed back to throw (Perspective, BilinearForward, BilinearReverse), so there is nothing to backport.
- The tile/mirror modulo refactor in `f2e0ee1` (`virtualPixelModulo`) only removes `-0` indices and gives the same
  pixels. It's not a bug fix for users.
