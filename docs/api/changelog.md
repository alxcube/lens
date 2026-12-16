# Changelog

## v2.1.0 (unreleased)

- Added [ImageDataAdapter](/api/image-data-adapter): built-in `ImageAdapter` for raw RGBA image data
  (`{ width, height, data }`: `ImageData`, sharp raw output, pngjs, Jimp bitmap). Lens now works in Node.js with no
  extra packages; `@alxcube/lens-jimp` is optional. The adapter is registered by default, so such objects can be
  passed directly to `distort()` and `distortUnwrap()`.
- Fixed `HORIZONTAL_TILE_EDGE` / `VERTICAL_TILE_EDGE` [virtual pixel methods](/api/virtual-pixel-method) outside
  both image axes: the tiled axis now keeps tiling there (like ImageMagick) instead of falling back to plain `EDGE`.
- Fixed `GRAY` virtual pixel color: it is now exactly half of the quantum range (127.5), as in ImageMagick, instead of 127.

## v2.0.0

- Improved performance.
- Added [Polynomial](/guide/distortions/polynomial) distortion.
- Added `abortSignal` option to allow abort distortion process.
- Migrated from Webpack/Jasmine stack to Vite/Vitest.
- Drastically refactored code.
