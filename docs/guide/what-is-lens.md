# What is Lens?

Lens is a TypeScript library for raster image distortions. It is a port of ImageMagick's `-distort` operator
(`DistortImage()` and the resampling code around it) and gives the same results: the same distortions, arguments, defaults, filters and virtual pixel methods.

Lens uses [reverse pixel mapping](/guide/basic-concepts/reverse-pixel-mapping): for every pixel of the result, it
finds where it comes from in the source image and looks up the color there.

## Distortions

Lens has every ImageMagick distortion except `Resize`:

| Distortion                                                        | Names                                  |
| ----------------------------------------------------------------- | -------------------------------------- |
| [Affine](/guide/distortions/affine)                               | `Affine`, `AffineProjection`           |
| [ScaleRotateTranslate](/guide/distortions/scale-rotate-translate) | `ScaleRotateTranslate` (`SRT`)         |
| [RigidAffine](/guide/distortions/rigid-affine)                    | `RigidAffine`                          |
| [Perspective](/guide/distortions/perspective)                     | `Perspective`, `PerspectiveProjection` |
| [Bilinear](/guide/distortions/bilinear)                           | `BilinearForward`, `BilinearReverse`   |
| [Polynomial](/guide/distortions/polynomial)                       | `Polynomial`                           |
| [Arc](/guide/distortions/arc)                                     | `Arc`                                  |
| [Polar](/guide/distortions/polar)                                 | `Polar`, `DePolar`                     |
| [Cylinder](/guide/distortions/cylinder)                           | `Cylinder2Plane`, `Plane2Cylinder`     |
| [Barrel](/guide/distortions/barrel)                               | `Barrel`, `BarrelInverse`              |
| [Shepards](/guide/distortions/shepards)                           | `Shepards`                             |

You can also write your own distortion as a [ReversePixelMapper](/api/reverse-pixel-mapper) and pass it to
`distort()`.

## Resampling

- [EWA](/guide/basic-concepts/ewa-resampling-and-filters) (elliptical weighted average) area resampling, the default,
  with all of ImageMagick's [resample filters](/api/filter-name) set up for `-distort`, and custom filters.
- Interpolated (point) lookup with all of ImageMagick's [interpolation methods](/api/interpolation-method).
- [Supersampling](/guide/basic-concepts/pixel-color-lookup#supersampling) (`outputScaling`).
- All of ImageMagick's [virtual pixel methods](/api/virtual-pixel-method) except `Dither` and `CheckerTile`, matte
  color for invalid pixels, and [virtual viewports](/guide/basic-concepts/virtual-viewport): best fit, custom output
  viewport, source page offset and repage.

## Environments

Lens works in browsers and in Node.js, with no dependencies:

- in browsers it distorts `HTMLCanvasElement` and `OffscreenCanvas`, through the [Canvas](/api/canvas) adapter;
- everywhere (Node.js, browsers, Web Workers) it distorts raw RGBA data such as `ImageData`, sharp raw output, pngjs
  images or a Jimp `bitmap`, through [ImageDataAdapter](/api/image-data-adapter).

Other image types can be added with your own [ImageAdapter](/api/image-adapter). Lens is distributed as an ES module
and as a UMD bundle; see [Getting Started](/guide/getting-started).

## Fidelity to ImageMagick

Lens follows ImageMagick's source code, not just its documentation. Its repository has a compare tool
(`npm run compare`) that runs Lens and ImageMagick on the same images and arguments and compares the results pixel by
pixel. It covers every distortion, resample filter and interpolation method, and every virtual pixel method except `Random`; CI runs it on every change. Known
differences are listed with their reasons, and described on the distortion pages.

There is one deliberate difference: where ImageMagick silently switches to another distortion (for example
`Perspective` or `Bilinear` with fewer than 4 control points fall back to `Affine`), Lens throws an error, so you
decide what to do instead.

[Supported ImageMagick Features](/guide/supported-imagemagick-features) lists what is supported, and the
[cheatsheet](/guide/cheatsheet) shows the Lens equivalent of each ImageMagick option.

## What's new in v2.2

Lens 2.2 can run distortions on the GPU with WebGPU, in the browser and in Node.js: set `backend: "gpu"` (or `"auto"`)
after registering the backend from `@alxcube/lens/gpu`. Every built-in distortion, resampler, filter, interpolation
and virtual pixel method runs there, tens of times faster on large images, and Lens falls back to the CPU, visibly,
where the GPU can't run it. The CPU stays the default. See the [GPU backend](/guide/gpu) guide and the
[changelog](/api/changelog#v2-2-0).

## What's new in v2.1

Lens 2.1 adds the Barrel, Polar, Cylinder, Shepards, Bilinear, RigidAffine and ScaleRotateTranslate distortions, the
remaining ImageMagick filters and interpolation methods, `ImageDataAdapter` for Node.js, and ImageMagick's page offset
semantics. It also fixes many differences from ImageMagick's output.

- [Changelog](/api/changelog) for the full list.
- [Upgrade to v2.1](/guide/upgrade-to-v2.1) for changes that can affect code written for 2.0.
