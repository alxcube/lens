# Affine Distortion

The Affine distortion scales, rotates, translates and shears an image at once. Straight lines stay straight, and
parallel lines stay parallel. It comes in two forms:

- **Affine** takes control points: source points and where they go in the result.
- **AffineProjection** takes the 6 coefficients of the affine matrix.

```ts
// Move (0, 0) to (80, 50), (100, 0) to (125, 80) and (0, 100) to (70, 100)
const result = await distort(
  image,
  "Affine",
  [0, 0, 80, 50, 100, 0, 125, 80, 0, 100, 70, 100],
  { viewport: "bestFit" }
);
```

| Source                                                | `Affine` with 3 control points, best fit                          |
| ----------------------------------------------------- | ----------------------------------------------------------------- |
| ![Test table](/images/examples/affine/test-table.jpg) | ![Affine 3 points](/images/examples/affine/affine-3-points-2.png) |

See the [one point](/examples/affine/one-point), [two points](/examples/affine/two-points) and
[three points](/examples/affine/three-points) examples.

[[toc]]

## Affine arguments

ImageMagick: `-distort Affine "u0,v0 x0,y0 u1,v1 x1,y1 ..."`.

The arguments are a flat array of control points `[u0, v0, x0, y0, ..., uN, vN, xN, yN]`.

::: info
A **control point** is 4 numbers: `u, v`, a point of the source image, and `x, y`, where that point goes in the
result.
:::

What the distortion can do depends on the number of control points:

- 1 control point: [translation](<https://en.wikipedia.org/wiki/Translation_(geometry)>) only.
- 2 control points: translation, rotation and uniform scaling (the same as
  [RigidAffine](/guide/distortions/rigid-affine) with 2 points).
- 3 control points: any [affine transformation](https://en.wikipedia.org/wiki/Affine_transformation), shearing
  included. The points are mapped exactly.
- More than 3 control points: Lens fits the affine distortion that matches all the points best, using least squares.
  The points may then not map exactly.

For example, to correct the rotation and scale of a scanned document, map all 4 of its corners: the fit averages the
small errors of each point. But a single very bad point can spoil the whole fit, so check your points.

The number of arguments must be a non-zero multiple of 4, otherwise `InvalidArgumentsLength` is thrown. If the points
can't be fitted (e.g. all of them are on one line), `TypeError` is thrown.

The control points are converted to the 6 coefficients of an affine matrix, as for AffineProjection. The returned
`distortion` is an `Affine` instance.

## AffineProjection arguments

ImageMagick: `-distort AffineProjection "sx,rx,ry,sy,tx,ty"`.

```ts
const result = await distort(image, "AffineProjection", [
  sx,
  rx,
  ry,
  sy,
  tx,
  ty,
]);
```

The 6 arguments are the coefficients of the forward mapping, from a source image point $(X_s, Y_s)$ to a result point
$(X_d, Y_d)$:

$$X_d = s_x \cdot X_s + r_y \cdot Y_s + t_x$$
$$Y_d = r_x \cdot X_s + s_y \cdot Y_s + t_y$$

Lens inverts these equations to map result points back to the source image. Use this form if you already have the
coefficients. A matrix that can't be inverted throws `InvalidArgument`.

## Output viewport

Both forms support a best-fit viewport (`viewport: "bestFit"`, ImageMagick's `+distort`) that holds the whole result.
Without it, the result has the source image's viewport, so parts of the image can be cut off. See
[Virtual Viewport](/guide/basic-concepts/virtual-viewport).

## Resampling

Both work with [EWA](/guide/cheatsheet#ewa) and [interpolated](/guide/cheatsheet#interpolated-color-lookup)
resampling. The EWA ellipse is the same for every pixel.

## Differences from ImageMagick

None known: Lens matches ImageMagick's output on the [compare suite](/guide/what-is-lens#fidelity-to-imagemagick).

## Related distortions

- [ScaleRotateTranslate](/guide/distortions/scale-rotate-translate): an affine distortion given as centre, scale, angle
  and translation.
- [RigidAffine](/guide/distortions/rigid-affine): control points fitted with scale, rotation and translation only (no
  shear).

---

## Links

- [Affine distortion](https://www.imagemagick.org/Usage/distorts/#affine) at ImageMagick docs.
- [Affine transform details](https://www.imagemagick.org/Usage/distorts/affine/) at ImageMagick docs.
- [Affine transformation](https://en.wikipedia.org/wiki/Affine_transformation) at Wikipedia.
- [Affine transformations (and cousins)](http://www.leptonica.org/affine.html) at Leptonica.
