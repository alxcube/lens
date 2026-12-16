# Changelog

## v2.1.0 (unreleased)

- Added [ImageDataAdapter](/api/image-data-adapter): built-in `ImageAdapter` for raw RGBA image data
  (`{ width, height, data }`: `ImageData`, sharp raw output, pngjs, Jimp bitmap). Lens now works in Node.js with no
  extra packages; `@alxcube/lens-jimp` is optional. The adapter is registered by default, so such objects can be
  passed directly to `distort()` and `distortUnwrap()`.
- Fixed the `Box` EWA filter: its support is now `sqrt(2)/2` (≈0.7071), as ImageMagick uses for cylindrical Box
  filtering, instead of `0.5`. With `0.5` the ellipse often held no pixel centers, so output pixels were lost or blocky.
  Filter `blur` is now clamped to at least `1e-12`, as in ImageMagick (`0`, negative or `NaN` blur used to give
  `NaN` weights).

## v2.0.0

- Improved performance.
- Added [Polynomial](/guide/distortions/polynomial) distortion.
- Added `abortSignal` option to allow abort distortion process.
- Migrated from Webpack/Jasmine stack to Vite/Vitest.
- Drastically refactored code.
