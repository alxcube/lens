# Changelog

## Unreleased (2.2)

- Experimental WebGPU backend: new `backend` (`"cpu"` default, `"gpu"`, `"auto"`) and
  `gpu` options, and `DistortionResult.backend` / `fallbackReason`. The GPU backend ships in the `@alxcube/lens/gpu`
  subpath (`registerGpuBackend()`), so CPU-only bundles don't carry it. So far it runs Affine-family distortions with the
  point resampler, Nearest or Bilinear interpolation and Edge virtual pixels; anything else runs on CPU and reports why.
  See [backend](/api/distortion-api#backend-1).
- GPU backend: the mappers of every built-in distortion run on the GPU (Perspective, BilinearForward, BilinearReverse,
  Polynomial, Arc, Polar, DePolar, Cylinder2Plane, Plane2Cylinder, Barrel, BarrelInverse, Shepards, besides the Affine
  family), including the matte color outside the mapping's validity. Custom mappers run on CPU
  (`"unsupported-mapper"`). New fallback reason `"mapper-too-large"`, for coefficients beyond the device's buffer limit
  (Shepards with millions of control points). See the [supported mappers](/api/distortion-api#backend-1).
- GPU backend: every interpolation method (Average, Average9, Average16, Background, Bilinear, Blend, Catrom, Integer,
  Mesh, Nearest, Spline) and every virtual pixel method (Background, Edge, Mirror, Random, Tile, Transparent, Black,
  Gray, White, HorizontalTile, VerticalTile, HorizontalTileEdge, VerticalTileEdge) run on the GPU with the point
  resampler, in any combination. Only EWA and custom resamplers still run on CPU (`"unsupported-resampler"`). The
  shader computes colors in 0–255 units, as the CPU does, so Average sums, Blend halves and Gray's 127.5 round the same
  way. `Random` virtual pixels use a hash-based generator seeded per run on the GPU: uniformly random source pixels, but
  not the ones `Math.random()` picks on CPU. See the [GPU support tables](/api/distortion-api#backend-1).
- GPU backend: EWA resampling (the default resampler) runs on the GPU for every built-in distortion and every resample
  filter: built-in filters, presets and custom `ResampleFilter` objects alike, since the GPU gets the same 1024-entry
  weight lookup table the CPU builds. Every built-in mapper's partial derivatives are ported to WGSL; the ellipse setup
  (ImageMagick's ClampUpAxes), the 'too large ellipse' shortcuts, the alpha-weighted average and the matte follow the
  CPU. `"unsupported-resampler"` now only comes with a custom color resampler. Results differ from the CPU's by at most
  one level as composited; see the [GPU support tables](/api/distortion-api#backend-1).
- GPU backend: output scaling (supersampling) and fractional output viewport origins run on the GPU, with the CPU's
  pixels (the scaled-up output is scaled down by the image adapter, as on CPU). `"unsupported-option"` now only comes
  with an output viewport whose size isn't a whole number of pixels.
- GPU backend: images of any size. The output is computed and read back in tiles of at most 64 MiB; a source beyond the
  device's buffer limit is uploaded per tile, only the region the tile reads. Every pass is split into dispatches of
  about 100 ms, sized by the device's measured throughput (watchdog: 2 s on Windows), and the abort signal is checked
  between them. EWA pixels whose ellipse covers more than 8192 source pixels are computed cooperatively by a
  workgroup: a 1024 × 1024 Perspective horizon with Edge virtual pixels takes 32 ms on a laptop RTX 4070 (14 s on CPU),
  where it used to run on CPU with `"ewa-too-heavy"`, which now only comes with ellipses of more than 2³¹ source
  pixels. `"image-too-large"` only comes when the source region of a single tile exceeds the buffer limit. Shepards
  with more than about a million control points runs on CPU (`"mapper-too-large"`). See
  [large images](/api/distortion-api#large-images-and-the-gpu-watchdog).
- GPU backend: a lost device (or one out of memory) no longer fails the distortion: Lens drops the device and its
  shaders and retries once on a new device (or with smaller tiles), then runs on CPU with the new fallback reasons
  `"device-lost"`, `"out-of-memory"` or `"gpu-error"` (a validation error). The result is written only after a
  successful run, never partially. See [device loss](/api/distortion-api#device-loss-and-errors).
- `backend: "auto"`: the GPU for outputs of at least 256 × 256 pixels when the device and shader are ready, otherwise
  from 1024 × 1024 (768 × 768 with EWA); smaller outputs run on CPU with the new fallback reason
  `"below-auto-threshold"`, without requesting a device. Without `registerGpuBackend()`, "auto" reports
  `"gpu-not-registered"`, as "gpu" does. See [backend](/api/distortion-api#backend-1).
- New optional `BulkRgbaAccessor` image adapter capability (`readRgba()` / `writeRgba()`, `isBulkRgbaAccessor()`),
  implemented by `ImageDataAdapter` and `Canvas`.

## v2.1.1

- Fixed `serviceContainer.restore()` leaving the container without `ColorResamplerFactoriesPool` when the pool was
  first created after `backup()`: every later distortion threw `Service "ColorResamplerFactoriesPool" was not found`.
  The pool is now registered with the other services, so it can also be resolved before `ColorResamplerResolver`, and
  a pool registered by the user is no longer replaced on first use. Also released in [v2.0.3](#v2-0-3).

## v2.1.0

Upgrading from 2.0? See the [upgrade guide](/guide/upgrade-to-v2.1) for behaviour changes.
Bug fixes also released in [v2.0.2](#v2-0-2) are listed here too, for users upgrading from 2.0.0 or 2.0.1.

- **Behaviour change:** the source offset (`imageViewportOffset`, or an offset set on the source adapter's viewport)
  follows ImageMagick's page offset semantics. It is subtracted from the source lookup only in a best-fit distortion
  (`viewport: "bestFit"` / `true` with a distortion that supports best fit), and never for Arc. Otherwise it only
  moves offset-dependent coefficients such as the default centre, and without a `viewport` the result starts at
  `(0, 0)`, as ImageMagick's `-distort` output. DePolar ignores the output viewport offset in its mapping, as in
  ImageMagick. New `isBestFitInEffect()` and `isSourceOffsetCorrected()` helpers, the optional
  `BestFitReversePixelMapper.skipSourceOffsetCorrection` flag and the `OutputViewportAwareReversePixelMapper`
  interface (with `isOutputViewportAwareReversePixelMapper()`). See the
  [upgrade guide](/guide/upgrade-to-v2.1#source-offset-follows-imagemagick).
- Added the [ScaleRotateTranslate](/guide/distortions/scale-rotate-translate) (`Distortion.SCALE_ROTATE_TRANSLATE`)
  and [RigidAffine](/guide/distortions/rigid-affine) (`Distortion.RIGID_AFFINE`) distortions, ported from ImageMagick's
  `-distort SRT` and `-distort RigidAffine` (`"SRT"` / `Distortion.SRT` is registered as an alias, as in ImageMagick), with `ScaleRotateTranslateFactory` (and the
  `ScaleRotateTranslateDistortionArgs` type) and `RigidAffineFactory`. Both create an `Affine` reverse pixel mapper and
  match ImageMagick's output on the comparison suite. ImageMagick's `Resize` distortion is not added (see
  [Supported ImageMagick features](/guide/supported-imagemagick-features#distortions)).
- Added the [BilinearForward and BilinearReverse](/guide/distortions/bilinear) distortions
  (`Distortion.BILINEAR_FORWARD`, `Distortion.BILINEAR_REVERSE`), ported from ImageMagick's `-distort BilinearForward`
  and `-distort BilinearReverse`, with `BilinearForwardFactory` and `BilinearReverseFactory`. BilinearForward has its
  own reverse pixel mapper, `BilinearForward` (result pixels with no solution get the matte color); BilinearReverse
  creates a `Polynomial` (order 1.5) mapper. Both need at least 4 control points and, unlike ImageMagick, don't fall back
  to `Affine` with fewer (`InvalidArgumentsLength`).
  Both match ImageMagick's output on the comparison suite.
- Added the [Barrel and BarrelInverse](/guide/distortions/barrel) distortions (`Distortion.BARREL`,
  `Distortion.BARREL_INVERSE`), ported from ImageMagick's `-distort Barrel` and `-distort BarrelInverse`, with
  `BarrelFactory`, `BarrelInverseFactory`, the `BarrelDistortionArgs` type and the `Barrel` reverse pixel mapper (EWA
  supported, no best fit, as in ImageMagick). All ImageMagick argument forms (3, 4, 5, 6, 8 and 10 arguments) are
  supported. Both match ImageMagick's output on the comparison suite.
- Added the [Polar and DePolar](/guide/distortions/polar) distortions (`Distortion.POLAR`, `Distortion.DE_POLAR`),
  ported from ImageMagick's `-distort Polar` and `-distort DePolar`, with `PolarFactory`, `DePolarFactory`, the
  `PolarDistortionArgs` type and the `Polar` and `DePolar` reverse pixel mappers (EWA and best fit supported, as in
  ImageMagick, including its best-fit geometry and the special radii `0` and `-1`). Both match ImageMagick's output on
  the comparison suite.
- Added the [Cylinder2Plane and Plane2Cylinder](/guide/distortions/cylinder) distortions
  (`Distortion.CYLINDER_TO_PLANE`, `Distortion.PLANE_TO_CYLINDER`), ported from ImageMagick's `-distort Cylinder2Plane`
  and `-distort Plane2Cylinder`, with `Cylinder2PlaneFactory`, `Plane2CylinderFactory`, the `CylinderDistortionArgs`
  type and the `Cylinder2Plane` and `Plane2Cylinder` reverse pixel mappers (EWA and best fit supported, as in
  ImageMagick, including its best-fit geometry; Plane2Cylinder gives the matte color behind its horizon, with an
  anti-aliased band). Both match ImageMagick's output on the comparison suite.
- Added the [Shepards](/guide/distortions/shepards) distortion (`Distortion.SHEPARDS`), ported from ImageMagick's
  `-distort Shepards`, with `ShepardsFactory`, the `Shepards` reverse pixel mapper and the `SHEPARDS_DEFAULT_POWER`
  constant. ImageMagick's `-define shepards:power` is the second argument of the `Shepards` constructor:
  `distort(image, new Shepards(controlPoints, power))`; by name, the default power 2 is used. EWA is supported with identity derivatives and
  there is no best fit, as in ImageMagick. It matches ImageMagick's output on the comparison suite. This completes the
  ImageMagick distortions (except `Resize`, see
  [Supported ImageMagick features](/guide/supported-imagemagick-features#distortions)).
- Fixed: with supersampling, the anti-aliased horizon of `Perspective` and `PerspectiveProjection` is one output pixel
  wide, as in ImageMagick. It was `outputScaling` times wider, which could show matte color on the ground side of the
  horizon.
- Fixed: `imageViewportOffset` is applied before the reverse pixel mapper is created, so
  `ReversePixelMapperFactory.create()` gets the source viewport with the offset, as ImageMagick's distortions see the
  image page offset. Built-in 2.0 distortions don't depend on it; custom factories that read the viewport offset do.
- Added [ImageDataAdapter](/api/image-data-adapter): built-in `ImageAdapter` for raw RGBA image data
  (`{ width, height, data }`: `ImageData`, sharp raw output, pngjs, Jimp bitmap). Lens now works in Node.js with no
  extra packages. `@alxcube/lens-jimp` supports Lens 2.0.x only: pass a Jimp image's `bitmap` instead. The adapter is registered by default, so such objects can be
  passed directly to `distort()` and `distortUnwrap()`.
- Fixed: EWA resampling now scans the same pixels as ImageMagick. It includes the last scanline of the ellipse
  bounding parallelogram and uses ImageMagick's integer scanline width. Before, edges lost the filter's ringing on one
  side. EWA output on the comparison suite now matches ImageMagick exactly in most cases.
- Fixed: EWA falls back to `interpolationMethod` when the filter weight sum isn't positive, as ImageMagick does
  (e.g. at image edges where only the negative filter lobe covers opaque pixels). ImageMagick's default fallback is
  Bilinear, now also the Lens default (see below).
- Added [interpolation methods](/api/interpolation-method) `BILINEAR`, `BLEND`, `CATROM`, `MESH`, `NEAREST` and
  `SPLINE`, ported from ImageMagick's `-interpolate` methods of the same names. They weight colors by alpha, as
  ImageMagick does, and match ImageMagick's output on the comparison suite.
- Changed: the default `interpolationMethod` is now `InterpolationMethod.BILINEAR` (was `AVERAGE`), as in ImageMagick.
  This changes output when the option isn't set: with `preferredResampler: "point"` every pixel is interpolated
  bilinearly instead of averaging the 4 neighbours (smoother, and transparent pixels no longer bleed their color into
  edges), and with EWA the few edge pixels that fall back to interpolation now match ImageMagick. Pass
  `interpolationMethod: InterpolationMethod.AVERAGE` to keep the previous output.
- Fixed: partially valid pixels (perspective horizon anti-aliasing) are blended with `matteColor` weighting each color
  by its alpha, as ImageMagick does. A transparent matte no longer darkens the horizon band.
- Fixed: Polynomial distortion partial derivatives (ellipse size for EWA). All terms are summed and the derivative
  factors match ImageMagick 7. Before, only the last term was used, so strongly curved areas were under- or
  over-blurred.
- Fixed `HORIZONTAL_TILE_EDGE` / `VERTICAL_TILE_EDGE` [virtual pixel methods](/api/virtual-pixel-method) outside
  both image axes: the tiled axis now keeps tiling there (like ImageMagick) instead of falling back to plain `EDGE`.
- Fixed `GRAY` virtual pixel color: it is now exactly half of the quantum range (127.5), as in ImageMagick, instead of 127.
- Fixed the `Box` EWA filter: its support is now `sqrt(2)/2` (≈0.7071), as ImageMagick uses for cylindrical Box
  filtering, instead of `0.5`. With `0.5` the ellipse often held no pixel centers, so output pixels were lost or blocky.
  Filter `blur` is now clamped to at least `1e-12`, as in ImageMagick (`0`, negative or `NaN` blur used to give
  `NaN` weights).
- Fixed custom [resample filters](/api/resample-filter) with a window function other than `Box`: the window is now also
  applied at the ellipse center, and `filterWindowSupport` rescales the window, as in ImageMagick's
  `GetResizeFilterWeight()` / `filter:win-support`. Built-in 2.0 filters use a `Box` window and are not affected.
- Added the remaining ImageMagick [resample filters](/api/filter-name): `TRIANGLE`, `HERMITE`, `HANN`, `HAMMING`,
  `BLACKMAN`, `GAUSSIAN`, `QUADRATIC`, `CUBIC`, `CATROM`, `MITCHELL`, `JINC`, `SINC`, `SINC_FAST`, `KAISER`, `WELCH`,
  `PARZEN`, `BOHMAN`, `BARTLETT`, `LAGRANGE`, `LANCZOS`, `LANCZOS_SHARP`, `LANCZOS_2`, `LANCZOS_2_SHARP`, `COSINE`,
  `SPLINE`, `LANCZOS_RADIUS` and `CUBIC_SPLINE`. They are set up as ImageMagick does for `-distort` (windowed Jinc
  instead of windowed Sinc, Jinc lobe supports, sharpening blurs) and match ImageMagick's output on the comparison
  suite. New [weighting functions](/api/weighting-function-name) `TRIANGLE`, `HANN`, `HAMMING`, `BLACKMAN`,
  `GAUSSIAN`, `QUADRATIC`, `JINC`, `SINC`, `SINC_FAST`, `KAISER`, `WELCH`, `BOHMAN`, `LAGRANGE`, `COSINE` and
  `CUBIC_SPLINE` with their factories. `WeightingFunctionName` is now exported.
- Changed (behaviour): `filterBlur` now multiplies the filter preset's `blur` instead of replacing it, as ImageMagick's
  `-define filter:blur` does (so `LANCZOS_SHARP` keeps its sharpening). Built-in 2.0 presets have `blur` 1 and give
  the same output; only custom presets with their own `blur` are affected.
- Changed: the `scale` of the `ROBIDOUX`, `ROBIDOUX_SHARP` and `BOX` presets now holds ImageMagick's value (window
  first crossing / support, `0.25` for Robidoux). Their `Box` window ignores it, so output doesn't change.
- Fixed: `perceptibleReciprocal()` now limits `1/x` at `MAGICK_EPSILON` (1e-12, ImageMagick's `MagickEpsilon`) instead of
  `Number.EPSILON`, as ImageMagick's `MagickSafeReciprocal()` does. Only near-singular `Affine` / `Perspective` matrices
  are affected. Added the `MAGICK_EPSILON` constant.
- Fixed: `Arc` with 3 arguments (`[angle, rotation, outerRadius]`) now uses the outer radius and scales the radial size,
  as ImageMagick does; before, the outer radius was ignored unless the inner radius was also given. Equal inner and outer
  radius now throws `InvalidArgument`, as in ImageMagick.
- Fixed: `Polynomial` rejects non-integer orders other than `1.5` (e.g. `1.2` was accepted), as ImageMagick does. Arc and
  Polynomial argument checks use `MAGICK_EPSILON`, like ImageMagick's `MagickEpsilon`.
- Fixed: `gaussJordanElimination()` follows ImageMagick 7.1.2's `GaussJordanElimination()`. It divides by the pivot as
  is: pivots below `1e-12` were clamped to `MAGICK_EPSILON`, which gave wrong solutions. Of equal pivot candidates it
  takes the first, as ImageMagick does, and it swaps rows without the add/subtract trick that lost the smaller of two
  values of different magnitude. Direct `gaussJordanElimination()` calls are affected, mostly with tiny pivots or
  non-symmetric matrices. Distortions (`Affine`, `Perspective`, `Bilinear*`, `Polynomial`, `RigidAffine`) are
  practically unaffected.
- Docs: reworked for 2.1. Every distortion page has the same structure (arguments with their ImageMagick form, output
  viewport, resampling, differences from ImageMagick), the API reference matches the code, and
  [Supported ImageMagick Features](/guide/supported-imagemagick-features#differences-from-imagemagick) sums up where
  Lens differs from ImageMagick, including its defaults (`RobidouxSharp` filter, `TRANSPARENT` virtual pixels).

## v2.0.3

Bug-fix release: the `serviceContainer.restore()` fix from [v2.1.1](#v2-1-1) (`ColorResamplerFactoriesPool` lost after
`restore()`).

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
