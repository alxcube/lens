# Supported ImageMagick features

::: tip
See [cheatsheet](/guide/cheatsheet) of using corresponding ImageMagick features in Lens.
:::

## Distortions

- Affine
- AffineProjection
- Arc
- Barrel
- BarrelInverse
- BilinearForward (Bilinear)
- BilinearReverse
- Cylinder2Plane
- DePolar
- Perspective
- PerspectiveProjection
- Plane2Cylinder
- Polar
- Polynomial
- RigidAffine
- ScaleRotateTranslate (SRT)
- Shepards (with `-define shepards:power`)

Not supported: `Resize`. ImageMagick's `-distort Resize` is an affine scale to a fixed size that also leaves virtual
pixels out of the edge pixels (colors and alpha are taken only from the image). Lens's pipeline has no such mode. An
`Affine` distortion with control points `[0, 0, 0, 0, W, 0, w, 0, 0, H, 0, h]` (source size `W×H`, result size
`w×h`) and `viewport: { x: 0, y: 0, width: w, height: h }` gives the same pixels except at the image border, where
virtual pixels blend in.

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
