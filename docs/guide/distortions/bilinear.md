# Bilinear Distortions

The bilinear distortions map four (or more) control points, like the
[Perspective](/guide/distortions/perspective) distortion, but with bilinear equations instead of a perspective
projection:

$$X_d = C_{0} \cdot X_s + C_{1} \cdot Y_s + C_{2} \cdot X_s \cdot Y_s + C_{3},$$
$$Y_d = C_{4} \cdot X_s + C_{5} \cdot Y_s + C_{6} \cdot X_s \cdot Y_s + C_{7}$$

There are two of them, which differ in the direction these equations map:

- **BilinearForward** maps the _source_ image to the result. Straight horizontal and vertical lines of the source
  image stay straight in the result, and the four corners of a quadrilateral map to the four given points exactly. Other
  lines, such as diagonals, become curves. It is the distortion that ImageMagick's `-distort Bilinear` refers to.
- **BilinearReverse** maps the _result_ back to the source image. Straight horizontal and vertical lines of the
  result stay straight in the source image, so the source image's lines become curves. This is a
  [Polynomial](/guide/distortions/polynomial) distortion of order `1.5`.

Unlike Perspective, neither distortion has a horizon, and the result is not foreshortened: equal distances along an
edge stay equal. This is what you want when a flat image is mapped onto a non-planar quadrilateral, or to undo the
distortion of a scanned page that isn't flat. See the
[Bilinear vs Perspective example](/examples/bilinear/bilinear-vs-perspective) for all three side by side.

```ts
const forward = await distort(image, "BilinearForward", controlPoints);
const reverse = await distort(image, "BilinearReverse", controlPoints);
```

| Source                                      | `BilinearForward`                                                  | `BilinearReverse`                                                  |
| ------------------------------------------- | ------------------------------------------------------------------ | ------------------------------------------------------------------ |
| ![Grid](/images/examples/bilinear/grid.png) | ![BilinearForward](/images/examples/bilinear/bilinear-forward.png) | ![BilinearReverse](/images/examples/bilinear/bilinear-reverse.png) |

## Arguments

ImageMagick: `-distort BilinearForward "u0,v0 x0,y0 ..."` (or `-distort Bilinear`), `-distort BilinearReverse "..."`.

A flat array of control points `[u0, v0, x0, y0, ..., uN, vN, xN, yN]`, as for
[Affine](/guide/distortions/affine#affine-arguments) and [Perspective](/guide/distortions/perspective#perspective-arguments):
`u, v` is a point in the source image and `x, y` is where it goes in the result.

- With 4 control points, the points are mapped exactly. With more, the coefficients are fitted to all of them by least
  squares.
- If the number of arguments is not a multiple of 4, or less than 16 (4 control points), `InvalidArgumentsLength` is
  thrown (see [differences](#differences-from-imagemagick)).
- If the points can't be fitted (for example all of them are the same point), `TypeError` is thrown.

The returned `distortion` is a `BilinearForward` instance for BilinearForward, and a `Polynomial` instance (order
`1.5`) for BilinearReverse.

## BilinearForward and invalid pixels

To find the source pixel of each result pixel, BilinearForward solves the bilinear equations backwards, which needs
the square root of a quadratic equation. Where it has no solution, the result pixel gets the
[matte color](/guide/cheatsheet#matte-color) (transparent by default). This happens outside the mapped area when the
quadrilateral is strongly distorted, and where it folds over itself. As in ImageMagick, the positive root is always
used, so parts of the image that would be flipped or folded are not shown correctly.

![BilinearForward with an invalid area, shown in pink](/images/examples/bilinear/bilinear-forward-invalid.png)

## Resampling

Both work with [EWA](/guide/cheatsheet#ewa) and [interpolated](/guide/cheatsheet#interpolated-color-lookup)
resampling. BilinearReverse scales the EWA ellipse by the partial derivatives of its equations, like Polynomial.
ImageMagick doesn't compute scaling for BilinearForward and uses the filter's unscaled circle for every pixel; Lens does
the same. This means that where BilinearForward shrinks the image a lot, EWA doesn't blur it more, and the result can
alias.

## Output viewport

ImageMagick can't compute a best-fit viewport for these distortions, so `viewport: "bestFit"` (ImageMagick's
`+distort`) gives an image of the source size, as without it. Use a
[custom viewport](/guide/cheatsheet#custom-output-viewport) to see more of the result.

## Differences from ImageMagick

- With 1 to 3 control points, ImageMagick silently falls back to the Affine distortion. Lens throws
  `InvalidArgumentsLength` instead: it doesn't switch distortions behind your back. Use
  [Affine](/guide/distortions/affine) explicitly for 1 to 3 control points.
- With [supersampling](/guide/cheatsheet#supersampling), Lens scales the BilinearForward EWA circle by the output
  scaling (as for all distortions); ImageMagick doesn't (`-set option:distort:scale`).

Otherwise both match ImageMagick's output on the [compare suite](/guide/what-is-lens#fidelity-to-imagemagick).

---

## Links

- [Bilinear distortions](https://imagemagick.org/Usage/distorts/#bilinear) at ImageMagick docs.
- [Bilinear interpolation](https://en.wikipedia.org/wiki/Bilinear_interpolation) at Wikipedia.
