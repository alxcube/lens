# Changelog

## v2.0.5

Bug-fix release.

- Fixed: `gaussJordanElimination()` follows ImageMagick 7.1.2's `GaussJordanElimination()`. It divides by the pivot as
  is: pivots below `1e-12` were clamped to `MAGICK_EPSILON`, which gave wrong solutions. Of equal pivot candidates it
  takes the first, as ImageMagick does, and it swaps rows without the add/subtract trick that lost the smaller of two
  values of different magnitude. Direct `gaussJordanElimination()` calls are affected, mostly with tiny pivots or
  non-symmetric matrices. Distortions (`Affine`, `Perspective`, `Polynomial`) are practically unaffected.
  Also released in 2.1.0.

## v2.0.4

Bug-fix release.

- **(output change)** Fixed output viewports with a fractional origin: a [`viewport`](/api/distortion-api#viewport)
  like `{ x: 0.5, … }`, or an [`outputScaling`](/api/distortion-api#outputscaling) that makes the scaled origin
  fractional (`viewport.x` 1 with `outputScaling: 1.5`). Every pixel was written one column (and with a fractional `y`,
  one row) too early: the first pixel of each row landed at the end of the row above, and the last column (or row) was
  left transparent. Output pixel `(i, j)` now gets the color at viewport position `(x1 + i, y1 + j)`. Integer origins
  give the same output as before. Also released in 2.1.2.

## v2.0.3

Bug-fix release.

- Fixed `serviceContainer.restore()` leaving the container without `ColorResamplerFactoriesPool` when the pool was
  first created after `backup()`: every later distortion threw `Service "ColorResamplerFactoriesPool" was not found`.
  The pool is now registered with the other services, so it can also be resolved before `ColorResamplerResolver`, and
  a pool registered by the user is no longer replaced on first use.

## v2.0.2

Bug-fix release: backports of ImageMagick fidelity fixes found during 2.1 development. No new features.

::: warning Output changes
Fixes marked **(output change)** give different pixels for the same call than 2.0.1. Snapshot or golden-image tests of
distorted output may need to be regenerated.
:::

EWA resampling:

- **(output change)** Fixed: EWA resampling now scans the same pixels as ImageMagick. It includes the last scanline of
  the ellipse bounding parallelogram, uses ImageMagick's integer scanline width and its filter lookup rounding. Before,
  edges lost the filter's ringing on one side. Affects every distortion that uses EWA (the default resampler for most
  distortions).
- **(output change)** Fixed: EWA falls back to `interpolationMethod` when the filter weight sum isn't positive, as
  ImageMagick does (e.g. at image edges where only the negative filter lobe covers opaque pixels). Before, such pixels
  could get wrong or extreme colors. ImageMagick's default fallback is Bilinear, which Lens 2.0 doesn't have, so with
  the default `Average` these edge pixels can still differ from ImageMagick.
- **(output change)** Fixed: partially valid pixels (the anti-aliased Perspective horizon) are blended with
  `matteColor` weighting each color by its alpha, as ImageMagick does. A transparent matte color no longer darkens the
  horizon band. Affects both EWA and point resampling.
- **(output change)** Fixed the `Box` filter: its support is now `sqrt(2)/2` (≈0.7071), as ImageMagick uses for
  cylindrical (EWA) Box filtering, instead of `0.5`. With `0.5` the ellipse often held no pixel centers, so output
  pixels were lost or blocky.
- Fixed: filter `blur` is clamped to at least `1e-12`, as in ImageMagick. `0`, negative or `NaN` blur gave `NaN`
  weights (broken output).
- Fixed custom filter presets with a window other than `Box` (built-in presets aren't affected): the window function is
  applied at the ellipse center too, as in ImageMagick's `GetResizeFilterWeight()`, and `filterWindowSupport` now
  rescales the window function like ImageMagick's `filter:win-support`.

Distortions:

- **(output change)** Fixed Polynomial distortion partial derivatives (EWA ellipse size): all terms are summed and the
  derivative factors match ImageMagick 7. Before, only the last term was used, so areas were over- or under-blurred.
- **(output change)** Fixed `Arc` with 3 arguments (`[angle, rotation, outerRadius]`): the outer radius was ignored
  unless the inner radius was given too. It now sets the outer radius and scales the radial size, as in ImageMagick.
- **(output change)** Fixed Perspective / PerspectiveProjection with supersampling (`outputScaling` > 1) and the horizon
  in view: the anti-aliased horizon band was `outputScaling` times too wide and could get matte color on the ground
  side. Without supersampling nothing changes.
- `Arc` with equal inner and outer radius throws `InvalidArgument` (as ImageMagick does) instead of giving degenerate
  output.
- `Polynomial` rejects non-integer orders other than `1.5` (e.g. `1.2`) with `InvalidArgument`. Before, orders below
  `1.5` were accepted and truncated.
- Arc angle / radius checks, the Polynomial order check and the safe reciprocal used for Affine / Perspective matrices
  use ImageMagick's `MagickEpsilon` (`1e-12`, exported as `MAGICK_EPSILON`) instead of `Number.EPSILON`. Only values
  between the two thresholds behave differently (near-singular matrices are clamped as in ImageMagick).

Virtual pixels:

- **(output change)** Fixed `HORIZONTAL_TILE_EDGE` / `VERTICAL_TILE_EDGE` [virtual pixel methods](/api/virtual-pixel-method)
  outside both image axes: the tiled axis now keeps tiling there, as in ImageMagick, instead of falling back to plain
  `EDGE`.
- **(output change)** Fixed `GRAY` virtual pixel color: it is now exactly half of the quantum range (127.5), as in
  ImageMagick, instead of 127.

Other:

- Fixed `Canvas.isOffscreen()` throwing where `OffscreenCanvas` doesn't exist (older browsers, some test environments).
- Fixed the `isPixelAccessorWithDimensions()` type guard, which accepted any object with numeric `width` and `height`.
- Custom `ReversePixelMapperFactory` implementations now get the source viewport with `imageViewportOffset` already
  applied in `create()`. Before, the offset was applied after the mapper was created. A factory that throws no longer
  leaves a passed image adapter with the offset and background color applied.

## v2.0.0

- Improved performance.
- Added [Polynomial](/guide/distortions/polynomial) distortion.
- Added `abortSignal` option to allow abort distortion process.
- Migrated from Webpack/Jasmine stack to Vite/Vitest.
- Drastically refactored code.
