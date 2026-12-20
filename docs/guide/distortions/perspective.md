# Perspective Distortion

The Perspective distortion makes parts of an image look closer and other parts further away, as if the image plane
were seen at an angle. Straight lines stay straight, but parallel lines may converge. It comes in two forms:

- **Perspective** takes 4 or more control points: source points and where they go in the result.
- **PerspectiveProjection** takes the 8 coefficients of the perspective matrix.

Typical uses are [perspective control](https://en.wikipedia.org/wiki/Perspective_control) (straightening converging
lines in photos) and [image registration](https://en.wikipedia.org/wiki/Image_registration), or putting a flat image
onto a surface seen at an angle.

```ts
// prettier-ignore
const result = await distort(image, "Perspective", [
  97, 236, 97, 236, // keep these two points
  275, 255, 275, 255,
  95, 432, 97, 432, // move (95, 432) to (97, 432)
  282, 397, 275, 397, // move (282, 397) to (275, 397)
]);
```

| Source                                              | `Perspective` with 4 control points                                       |
| --------------------------------------------------- | ------------------------------------------------------------------------- |
| ![Sculpture](/images/examples/perspective/fall.jpg) | ![Perspective applied](/images/examples/perspective/fall_perspective.png) |

See the [Perspective Control](/examples/perspective/perspective-control) and
[Drawing a 3D Box](/examples/perspective/draw-3d-box) examples.

[[toc]]

## Theory

A perspective distortion maps a source point $(X_s, Y_s)$ to a result point $(X_d, Y_d)$ with:

$$X_d = \frac{s_x \cdot X_s + r_y \cdot Y_s + t_x}{p_x \cdot X_s + p_y \cdot Y_s + 1}$$
$$Y_d = \frac{r_x \cdot X_s + s_y \cdot Y_s + t_y}{p_x \cdot X_s + p_y \cdot Y_s + 1}$$

The coefficients form a matrix:

$$
\begin{pmatrix}
s_x & r_y & t_x \\
r_x & s_y & t_y \\
p_x & p_y & 1
\end{pmatrix}
$$

The first 6 values are the coefficients of an [affine matrix](/guide/distortions/affine#affineprojection-arguments),
in matrix order. The extra $p_x, p_y$ form a divisor that makes the image smaller in one direction, which gives the
perspective 'distance' effect. With both set to zero, the distortion is affine.

## Perspective arguments

ImageMagick: `-distort Perspective "u0,v0 x0,y0 u1,v1 x1,y1 ..."`.

A flat array of control points `[u0, v0, x0, y0, ..., uN, vN, xN, yN]`, as for
[Affine](/guide/distortions/affine#affine-arguments): `u, v` is a source image point and `x, y` is where it goes in
the result.

- With 4 control points, the points are mapped exactly. With more, the coefficients are fitted to all of them by
  least squares.
- Fewer than 4 control points (16 arguments), or a number of arguments that isn't a multiple of 4, throw
  `InvalidArgumentsLength`.

The returned `distortion` is a `Perspective` instance.

## PerspectiveProjection arguments

ImageMagick: `-distort PerspectiveProjection "sx,ry,tx,rx,sy,ty,px,py"`.

The 8 coefficients of the forward matrix above, row by row. The 9th coefficient is always 1 and is not passed.

```ts
// prettier-ignore
const result = await distort(image, "PerspectiveProjection", [
  sx, ry, tx, rx, sy, ty, px, py,
]);
```

Lens inverts the matrix to map result points back to the source image. A matrix that can't be inverted throws
`InvalidArgument`.

## Output viewport

Both forms support a best-fit viewport (`viewport: "bestFit"`, ImageMagick's `+distort`) that holds the whole result:

```ts {2}
const result = await distort(image, "Perspective", args, {
  viewport: "bestFit", // or true
});
```

## Viewing distant horizons

::: tip
See [Viewing Distant Horizons](https://www.imagemagick.org/Usage/distorts/#horizon) at ImageMagick docs for examples.
:::

If the control points or the matrix put a vanishing point inside the result, a 'horizon' appears. On one side of it
lies the image plane (the image itself and the virtual pixels around it), on the other the 'sky': pixels whose source
point would be infinitely far away, or behind the viewer. The sky only appears when the image is strongly
foreshortened.

The sky pixels are invalid and get the [matte color](/guide/basic-concepts/virtual-pixels-and-matte#invalid-distortion-pixels-matte),
transparent by default. The pixels next to the horizon are anti-aliased by blending with it.

```ts{2}
const result = await distort(image, "Perspective", args, {
  matteColor: "#f00", // red
});
```

## Resampling

Both work with [EWA](/guide/cheatsheet#ewa) and [interpolated](/guide/cheatsheet#interpolated-color-lookup)
resampling. EWA is especially useful here: near the horizon, a single result pixel covers a large area of the source.

## Differences from ImageMagick

With fewer than 4 control points, ImageMagick silently falls back to the Affine distortion. Lens throws
`InvalidArgumentsLength` instead: it doesn't switch distortions behind your back. Use
[Affine](/guide/distortions/affine) explicitly for 1 to 3 control points.

Otherwise Lens matches ImageMagick's output on the [compare suite](/guide/what-is-lens#fidelity-to-imagemagick).

---

## Links

- [Perspective distortion](https://www.imagemagick.org/Usage/distorts/#perspective) at ImageMagick docs.
- [Affine transformations (and cousins)](http://www.leptonica.org/affine.html) at Leptonica.
