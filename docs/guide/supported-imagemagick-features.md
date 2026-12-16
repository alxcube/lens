# Supported ImageMagick features

::: tip
See [cheatsheet](/guide/cheatsheet) of using corresponding ImageMagick features in Lens.
:::

## Distortions

- Affine
- AffineProjection
- Arc
- Perspective
- PerspectiveProjection

## Color Lookup Methods

- Elliptical Weighted Average
- Interpolated
- Supersampling

## Resample Filters

All of them are set up as ImageMagick does for `-distort` (cylindrical EWA use), see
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

## Virtual Pixel Methods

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

## Interpolation Methods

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
