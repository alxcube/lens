# Perspective Distortion

Perspective distortion allows to transform images in such way that some part of image
become looking closer and the other part looking closer. In perspective distortion
straight lines remains straight, but parallel lines may not remain parallel.

::: details Use cases
The use cases of perspective distortion are e.g.

- [Image Registration](https://en.wikipedia.org/wiki/Image_registration)
- [Perspective Control](https://en.wikipedia.org/wiki/Perspective_control)

:::

[[toc]]

### Theory

Perspective distortion is defined by following equations:

$$ X_d = \frac{s_x \cdot X_s + r_y \cdot Y_s + t_x}{p_x \cdot X_s + p_y \cdot Y_s + 1}$$
$$Y_d = \frac{r_x \cdot X_s + s_y \cdot Y_s + t_y}{p_x \cdot X_s + p_y \cdot Y_s + 1}$$

where $X_d$, $Y_d$ are destination image coords,
$X_s$, $Y_s$ are source image coords and
$s_x, r_y, t_x, r_x, s_y, t_y, p_x, p_y, 1$ are coefficients of equations that
can be written in matrix form:

$$
\begin{pmatrix}
s_x & r_y & t_x \\
r_x & s_y & t_y \\
p_x & p_y & 1
\end{pmatrix}
$$

The first 6 values of matrix is in fact the same coefficients to that of the [affine matrix](./affine),
though they are slightly reordered to be more logical (in 'matrix math' terms, the first 6 elements have been
diagonally transposed).

The extra two arguments $p_x, p_y$ form a scaling divisor to the whole distortion which
causes the image to look smaller in the specific direction according to the values
given, and thus giving the distorted image the perspective 'distance' effect.
If these two values are set to zero, perspective distortion becomes equivalent to
affine distortion.

## Best-fit viewport

Perspective Distortion supports best-fit output image virtual viewport calculation to contain whole distorted image:

```ts{2}
const result = await distort(image, "Perspective", args, {
  viewport: "bestFit", // or true
});
```

## Usage

Perspective distortion comes in two forms of usage:

### Using control points

```ts
const result = await distort(image, "Perspective", controlPoints);
```

where `controlPoints` is flat array of control points mappings.

::: info
**_Control points mapping_** is 4 numbers: _U_, _V_, _X_, _Y_, where _U_ and _V_
are corresponding _x_ and _y_ coordinates of source image point, and _X_ and _Y_
are corresponding _x_ and _y_ coordinates of that point in result image.
:::

Perspective distortion requires at least 4 sets of control points (16 values). With fewer, `InvalidArgumentsLength` is
thrown. ImageMagick silently falls back to the Affine distortion there; Lens doesn't switch distortions behind your
back, so use [Affine](/guide/distortions/affine#affine-distortion-using-control-points) explicitly for 1 to 3 points.

If more than 4 sets of control points are given, Least Squares method will be used to
determine most accurate fitting for distortion.

### Using forward mapping perspective matrix

You can pass array of Perspective matrix coefficients as distortion arguments for
`"PerspectiveProjection"` distortion.

These coefficient are (from equations above): `[sx, ry, tx, rx, sy, ty, px, py]`. You don't need to pass 9th coefficient,
as it is constant 1.

```ts
const matrix = [sx, ry, tx, rx, sy, ty, px, py];
const result = await distort(image, "PerspectiveProjection", matrix);
```

Internally, this forward matrix will be inverted to get reverse pixel mapping perspective matrix.

## Viewing distant horizons

::: tip
See [Viewing Distant Horizons](https://www.imagemagick.org/Usage/distorts/#horizon)
at ImageMagick distortions guide for examples.
:::

If you adjust control points or forward matrix to produce vanishing point inside image
bounds, a 'horizon' will appear, which is the line on one side of which lies image
plane — image pixels itself and virtual pixels; and on the other side lies 'sky' —
pixels which coords maps to infinity in the source image.

The 'sky' will only appear in perspective distorted images when the resulting image
is highly foreshortened by the distortion.

These invalid pixels are transparent by default in Lens. You can change their color
by specifying custom color at `matteColor` option:

```ts{2}
const result = await distort(image, "Perspective", args, {
  matteColor: "#f00", // Red
});
```

---

## Links

- [Perspective Distortion details](https://www.imagemagick.org/Usage/distorts/#perspective) at ImageMagick docs.
- [Affine transformations (and cousins)](http://www.leptonica.org/affine.html) at Leptonica.
