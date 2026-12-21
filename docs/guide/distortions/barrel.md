# Barrel Distortions

The Barrel distortion corrects (or creates) the radial distortion of camera lenses: barrel distortion, where straight
lines bulge outwards, and pincushion distortion, where they bend inwards. Every point is moved along the line from the
centre of the distortion, by an amount that depends on its distance from that centre.

For a result pixel at distance $R_d$ from the centre, the source pixel is at distance $R_s$:

- **Barrel**: $R_s = (A \cdot R_d^3 + B \cdot R_d^2 + C \cdot R_d + D) \cdot R_d$
- **BarrelInverse**: $R_s = R_d / (A \cdot R_d^3 + B \cdot R_d^2 + C \cdot R_d + D)$

The radii are normalised: $R = 1$ is half the smaller of the source image width and height (the radius of the largest
circle centred in the image). The `A`, `B`, `C`, `D` coefficients are those of lens correction tools such as PTLens and
Hugin.

```ts
// Barrel effect, keeping the image size at the normalised radius 1
const barrel = await distort(image, "Barrel", [0.2, 0, 0]);
// Pincushion effect
const pincushion = await distort(image, "Barrel", [-0.1, 0, 0]);
// Inverse form
const inverse = await distort(image, "BarrelInverse", [0.1, 0, 0]);
```

| Source                                    | `Barrel [0.2, 0, 0]`                          | `Barrel [-0.1, 0, 0]`                                 | `BarrelInverse [0.1, 0, 0]`                                  |
| ----------------------------------------- | --------------------------------------------- | ----------------------------------------------------- | ------------------------------------------------------------ |
| ![Grid](/images/examples/barrel/grid.png) | ![Barrel](/images/examples/barrel/barrel.png) | ![Pincushion](/images/examples/barrel/pincushion.png) | ![BarrelInverse](/images/examples/barrel/barrel-inverse.png) |

BarrelInverse is not the exact inverse of Barrel with the same coefficients, but it is close for small coefficients,
and it is the form some lens correction tools use. See the [Barrel example](/examples/barrel/barrel-example) for more.

## Arguments

ImageMagick: `-distort Barrel "A B C [D [X Y]]"`, `-distort Barrel "Ax Bx Cx Dx Ay By Cy Dy [X Y]"`, and the same for
`BarrelInverse`.

| Number of arguments | Arguments                                |
| ------------------- | ---------------------------------------- |
| 3                   | `[A, B, C]`                              |
| 4                   | `[A, B, C, D]`                           |
| 5                   | `[A, B, C, X, Y]`                        |
| 6                   | `[A, B, C, D, X, Y]`                     |
| 8                   | `[Ax, Bx, Cx, Dx, Ay, By, Cy, Dy]`       |
| 10                  | `[Ax, Bx, Cx, Dx, Ay, By, Cy, Dy, X, Y]` |

- `D` defaults to `1 - (A + B + C)`, so the image keeps its size at the normalised radius 1. A larger `D` shrinks the
  whole image (by `1 / D` near the centre), a smaller one enlarges it.
- With 8 or 10 arguments, the X and Y coordinates have their own coefficients (`Ax…Dx` for X, `Ay…Dy` for Y), which
  gives an elliptical rather than circular distortion. Both radii are normalised by the same value.
- `X, Y` is the centre of the distortion, in source image coordinates. It defaults to the centre of the source image,
  including its viewport offset (`imageViewportOffset`, ImageMagick's page offset).
- Any other number of arguments throws `InvalidArgumentsLength`, as ImageMagick does.

The returned `distortion` is a `Barrel` instance; its `inverse` property is `true` for BarrelInverse, and its `coeffs`
are the de-normalised (pixel scale) coefficients `[Ax, Bx, Cx, Dx, Ay, By, Cy, Dy, X, Y]`.

Where the BarrelInverse divisor gets close to zero, the source point is very far away, and the result pixel gets the
[virtual pixel](/guide/basic-concepts/virtual-pixels-and-matte) color. As in ImageMagick, the reciprocal is bounded by
`1 / MagickEpsilon` (`1e12`), so a zero divisor doesn't produce `Infinity`.

## Resampling

Both work with [EWA](/guide/cheatsheet#ewa) and [interpolated](/guide/cheatsheet#interpolated-color-lookup)
resampling. The EWA ellipse is scaled by the partial derivatives of the radial polynomial at every pixel, as in
ImageMagick.

## Output viewport

ImageMagick can't compute a best-fit viewport for these distortions, so `viewport: "bestFit"` (ImageMagick's
`+distort`) gives an image of the source size, as without it. Use a
[custom viewport](/guide/cheatsheet#custom-output-viewport) to see more of the result.

::: info Source offset
With `imageViewportOffset` (ImageMagick's page offset), the default centre moves with the offset, but the image
doesn't: as in ImageMagick, the offset is subtracted from the source lookup only in a best-fit distortion, and these
distortions have no best fit. See [source offset](/guide/basic-concepts/virtual-viewport#source-image-offset).
:::

## Differences from ImageMagick

None known: both match ImageMagick's output on the [compare suite](/guide/what-is-lens#fidelity-to-imagemagick).

---

## Links

- [Barrel distortion](https://usage.imagemagick.org/distorts/#barrel) at ImageMagick docs.
- [BarrelInverse distortion](https://usage.imagemagick.org/distorts/#barrelinverse) at ImageMagick docs.
- [Distortion (optics)](<https://en.wikipedia.org/wiki/Distortion_(optics)>) at Wikipedia.
