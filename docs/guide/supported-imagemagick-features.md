# Supported ImageMagick Features

What Lens supports of ImageMagick's `-distort` and the settings it uses. Lens follows ImageMagick 7.1.2, and the
[compare tool](/guide/what-is-lens#fidelity-to-imagemagick) checks its output against it.

::: tip
The [cheatsheet](/guide/cheatsheet) shows how to use each feature in Lens.
:::

## Distortions

- [Affine](/guide/distortions/affine)
- [AffineProjection](/guide/distortions/affine#affineprojection-arguments)
- [Arc](/guide/distortions/arc)
- [Barrel](/guide/distortions/barrel)
- [BarrelInverse](/guide/distortions/barrel)
- [BilinearForward](/guide/distortions/bilinear) (ImageMagick's `Bilinear`)
- [BilinearReverse](/guide/distortions/bilinear)
- [Cylinder2Plane](/guide/distortions/cylinder)
- [DePolar](/guide/distortions/polar)
- [Perspective](/guide/distortions/perspective)
- [PerspectiveProjection](/guide/distortions/perspective#perspectiveprojection-arguments)
- [Plane2Cylinder](/guide/distortions/cylinder)
- [Polar](/guide/distortions/polar)
- [Polynomial](/guide/distortions/polynomial)
- [RigidAffine](/guide/distortions/rigid-affine)
- [ScaleRotateTranslate](/guide/distortions/scale-rotate-translate) (`SRT`)
- [Shepards](/guide/distortions/shepards) (with `-define shepards:power`)

Not supported: `Resize`. ImageMagick's `-distort Resize` is an affine scale to a fixed size that also leaves virtual
pixels out of the edge pixels (colors and alpha are taken only from the image). Lens's pipeline has no such mode. An
`Affine` distortion with control points `[0, 0, 0, 0, W, 0, w, 0, 0, H, 0, h]` (source size `W×H`, result size
`w×h`) and `viewport: { x: 0, y: 0, width: w, height: h }` gives the same pixels except at the image border, where
virtual pixels blend in.

### Lens extensions

- [Grid (table of places)](/guide/distortions/grid): `GridMapper`, a reverse pixel mapper given by a table of
  source places, interpolated bilinearly or by bicubic Hermite patches, with `GridMapper.fromMapper()` to build one
  from any mapper; it runs on the GPU backend too. ImageMagick has no equivalent (and no compare cases).

## Color lookup methods

- Elliptical Weighted Average (EWA), the default
- Interpolated (`-filter point`)
- Supersampling (`-set option:distort:scale`)

## Resample filters

The default is `RobidouxSharp` in Lens and `Robidoux` in ImageMagick. All of them are set up as ImageMagick does for `-distort` (cylindrical EWA use), see
[EWA Resampling and Filters](/guide/basic-concepts/ewa-resampling-and-filters).

- Robidoux
- RobidouxSharp
- Box
- Triangle
- Hermite
- Hann
- Hamming
- Blackman
- Gaussian
- Quadratic
- Cubic
- Catrom
- Mitchell
- Jinc
- Sinc
- SincFast
- Kaiser
- Welch
- Parzen
- Bohman
- Bartlett
- Lagrange
- Lanczos
- LanczosSharp
- Lanczos2
- Lanczos2Sharp
- Cosine
- Spline
- LanczosRadius
- CubicSpline

Not supported: `Point` (use `preferredResampler: "point"`), `MagicKernelSharp2013`, `MagicKernelSharp2021`, and the
expert `-define filter:*` settings other than `filter:blur` (`filterBlur`) and `filter:win-support`
(`filterWindowSupport`). Custom [filter presets](/api/resample-filter#resamplefilterpreset-interface) cover the
rest (support, window, sigma, Kaiser beta, B/C).

## Virtual pixel methods

Default: `Transparent` in Lens, `Edge` in ImageMagick.

- Background
- Edge
- Mirror
- Random
- Tile
- Transparent
- Black
- Gray
- White
- HorizontalTile
- VerticalTile
- HorizontalTileEdge
- VerticalTileEdge

Not supported: `Dither` and `CheckerTile`.

## Interpolation methods

Default: `Bilinear`, as in ImageMagick.

- Average
- Average9
- Average16
- Background
- Bilinear
- Blend
- Catrom
- Integer
- Mesh
- Nearest
- Spline

## Options

- `+distort` (best-fit viewport): `viewport: "bestFit"`
- `-define distort:viewport`: `viewport`
- `-set option:distort:scale`: `outputScaling`
- `-page` / `-repage` before `-distort` (source page offset): `imageViewportOffset`
- `-repage` / `+repage` after `-distort`: `repage`
- `-background`: `imageBackgroundColor`
- `-mattecolor`: `matteColor`
- `-filter`, `-define filter:blur`, `-define filter:win-support`: `filter`, `filterBlur`, `filterWindowSupport`
- `-interpolate`: `interpolationMethod`
- `-virtual-pixel`: `virtualPixelMethod`
- `-define shepards:power`: the `Shepards` constructor

## Differences from ImageMagick

- Where ImageMagick silently substitutes another distortion (`Perspective`, `BilinearForward` and `BilinearReverse`
  with fewer than 4 control points fall back to `Affine`), Lens throws `InvalidArgumentsLength`.
- Where ImageMagick fails without a message and returns the image unchanged (a best fit with no area for `DePolar`,
  `Cylinder2Plane` or `Plane2Cylinder`), Lens throws `InvalidArgument`.
- Different defaults: the resample filter is `RobidouxSharp` (ImageMagick: `Robidoux`), and the virtual pixel method
  is `Transparent` (ImageMagick: `Edge`). Set `filter` and `virtualPixelMethod` to get ImageMagick's defaults.
- With supersampling, Lens keeps the intermediate image in 8 bits, clamped. ImageMagick's HDRI build doesn't clamp
  it, so edge pixels can differ by a few levels.
- With supersampling, the `BilinearForward` EWA circle is scaled by the output scaling; ImageMagick doesn't scale it.
- The colors of the `Random` virtual pixel method are random, so they never match ImageMagick's.
- The built-in image adapters are 8-bit RGBA: ImageMagick's other color spaces, channel depths and `-channel` settings
  don't apply.
- Lens can run distortions on the GPU (`backend: "gpu"`, or `"auto"` to use it only where it pays off; WebGPU, see
  the [GPU backend guide](/guide/gpu)); ImageMagick's own GPU acceleration (OpenCL) has no option here. On GPU,
  Lens computes in 32-bit floats and may differ from its CPU output by one level per channel (more in a few
  documented edge cases: Nearest picks at exact pixel edges, the windowless Sinc filters, Perspective horizons). On GPU, `Random` virtual
  pixels come from a hash-based generator instead of `Math.random()`: still uniformly random, different pixels.
