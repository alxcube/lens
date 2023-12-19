# What is Lens?

Lens is JavaScript library for raster image distortions using
[reverse pixel mapping](/guide/basic-concepts/reverse-pixel-mapping) technique.

Generally, Lens is a refactored port of ImageMagick's [DistortImage()](https://imagemagick.org/api/MagickCore/distort_8c_source.html#l01667),
[ResamplePixelColor()](https://imagemagick.org/api/MagickCore/resample_8c_source.html#l00282) and some other functions.

Lens is cross environment and works in browsers and in Node.js.

## What's new in v2?

- Significant performance improvements - from 2x to more than 10x in certain cases.
- Added [Polynomial](/guide/distortions/polynomial) distortion.
- Improved TypeScript support.
- Smaller size.
- Ability to import as native ES module.
