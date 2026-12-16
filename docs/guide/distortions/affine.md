# Affine Distortion

Affine distortion performs scaling, rotation, translation and shearing of image simultaneously.
It supports best fit viewport calculation for output image that will contain whole distorted image.

[[toc]]

Affine distortion may be performed in 2 different ways:

## Affine distortion using control points

Affine distortion can be performed using an array of control points mapping:

```ts
const result = await distort(image, "Affine", controlPoints);
```

where `controlPoints` is flat array of control points mappings.

::: info
**_Control points mapping_** is 4 numbers: _U_, _V_, _X_, _Y_, where _U_ and _V_
are corresponding _x_ and _y_ coordinates of source image point, and _X_ and _Y_
are corresponding _x_ and _y_ coordinates of that point in result image.
:::

Behavior of distortion differs according to number of control points.

- If only one set (4 values) of control points given, only [translation](<https://en.wikipedia.org/wiki/Translation_(geometry)>)
  will be performed.
- If 2 sets (8 values) of control points given — scaling (vertical and horizontal
  simultaneously), rotation and translation can be performed.
- With 3 sets of control points all [affine transformations](https://en.wikipedia.org/wiki/Affine_transformation) became available.

When more than 3 sets of control points given, Lens will use Least Squares Fitting to
find the best '3 point' affine distortion matching all the coordinate pairs given.
That means the source image control points may not map exactly to destination image
control points, but a best-fit 'average' of all the points given. For example if you
have a scan of a document, you could locate and map all 4 corners of the document for
an affine distortion to correct for rotation and scaling of the document. In this way
you can get a better 'average' fit based of 4 points rather than 3 points.

Note that while more coordinates can produce a better and more accurate distortion, if
one coordinate pair is very bad, then the least squares fit may not produce a very
good fit at all. Some check to eliminate 'bad coordinate pairs' may be needed.

When using Control points form of an affine distortion, these control point mappings
are mathematically transformed into 6 special numbers which represent the 'coefficients'
of an Affine Projection.

## Affine distortion using affine matrix

The other form of using affine distortion is by using affine matrix:

```ts
const matrix = [sx, ry, rx, sy, tx, ty];
const result = await distort(image, "AffineProjection", matrix);
```

The 6 floating point arguments, $s_x, r_x, r_y, s_y, t_x, t_y$ are
(in the order to be given) the coefficients
used for the Forward Mapping of points in the source image to the destination image.
That is they are the mathematical values used to map a source image (u, v) to a
destination image (x, y).

These in turn form the distortion expressions:
$$X_d = s_x \cdot X_s + r_y \cdot Y_s + t_x$$
$$Y_d = r_x \cdot X_s + s_y \cdot Y_s + t_y$$

Where $X_s$, $Y_s$ are source image coordinates and $X_d$, $Y_d$ are destination image
coordinates. Internally Lens will reverse the above equations so as to do the
appropriate Pixel Mapping to map $X_d$, $Y_d$ coordinates to lookup the color at
$X_s$, $Y_s$ in the source image.

If you already have these coefficients pre-calculated, then you can directly supply
them to Lens to distort the image.

## Related distortions

- [ScaleRotateTranslate](/guide/distortions/scale-rotate-translate): affine distortion given as centre, scale, angle
  and translation.
- [RigidAffine](/guide/distortions/rigid-affine): control points fit with scale, rotation and translation only (no
  shear).

---

## Links

- [Affine distortion details](https://www.imagemagick.org/Usage/distorts/#affine) at
  ImageMagick docs.
- [Affine transform details](https://www.imagemagick.org/Usage/distorts/affine/) at
  ImageMagick docs.
- [Affine Transformation](https://en.wikipedia.org/wiki/Affine_transformation) at
  Wikipedia.
- [Affine transformations (and cousins)](http://www.leptonica.org/affine.html) at Leptonica.
