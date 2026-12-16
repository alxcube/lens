# Changelog

## v2.1.0 (unreleased)

Upgrading from 2.0? See the [upgrade guide](/guide/upgrade-to-v2.1) for behaviour changes.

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
  creates a `Polynomial` (order 1.5) mapper. With 1 to 3 control points both fall back to `Affine`, as in ImageMagick.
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
- Fixed: `Perspective` with 1 to 3 control points falls back to `Affine`, as in ImageMagick, instead of throwing
  `InvalidArgumentsLength`. `PerspectiveFactory.create()` now returns `Perspective | Affine`.
- Fixed: `imageViewportOffset` is applied before the reverse pixel mapper is created, so
  `ReversePixelMapperFactory.create()` gets the source viewport with the offset, as ImageMagick's distortions see the
  image page offset. Built-in 2.0 distortions don't depend on it; custom factories that read the viewport offset do.
- Added [ImageDataAdapter](/api/image-data-adapter): built-in `ImageAdapter` for raw RGBA image data
  (`{ width, height, data }`: `ImageData`, sharp raw output, pngjs, Jimp bitmap). Lens now works in Node.js with no
  extra packages; `@alxcube/lens-jimp` is optional. The adapter is registered by default, so such objects can be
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

## v2.0.0

- Improved performance.
- Added [Polynomial](/guide/distortions/polynomial) distortion.
- Added `abortSignal` option to allow abort distortion process.
- Migrated from Webpack/Jasmine stack to Vite/Vitest.
- Drastically refactored code.
