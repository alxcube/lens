# Cylinder Distortions

The Cylinder2Plane and Plane2Cylinder distortions project between a cylinder and a flat plane, as seen from the
cylinder's axis. The plane touches the cylinder at the centre of distortion, the centre of the source image, so the
image stays unchanged there.

- **Plane2Cylinder** takes a flat image and wraps it around the inside of a cylinder, then unrolls the cylinder: the
  sides of the image are compressed horizontally, and the rows bend towards the centre row. It gives a flat photo the
  look of a cylindrical panorama, or of a label on a bottle.
- **Cylinder2Plane** is its reverse: it takes an image that covers part of a cylinder (a cylindrical panorama, or a
  photo of a curved label) and flattens it: the sides are stretched, and the rows bend away from the centre row.

```ts
// Wrap a flat image around a cylinder: 90 degrees across the image width
const wrapped = await distort(image, "Plane2Cylinder", [90], {
  viewport: "bestFit",
});
// Flatten a cylindrical panorama that covers 90 degrees
const flattened = await distort(image, "Cylinder2Plane", [90], {
  viewport: "bestFit",
});
```

| Source                                    | `Plane2Cylinder [90]`, best fit                                 | `Cylinder2Plane [90]`, best fit                                 |
| ----------------------------------------- | --------------------------------------------------------------- | --------------------------------------------------------------- |
| ![Grid](/images/examples/barrel/grid.png) | ![Plane2Cylinder](/images/examples/cylinder/plane2cylinder.png) | ![Cylinder2Plane](/images/examples/cylinder/cylinder2plane.png) |

See the [Cylinder example](/examples/cylinder/cylinder-example) for more, including a Plane2Cylinder → Cylinder2Plane
round trip.

## Arguments

ImageMagick: `-distort Cylinder2Plane "fov_angle"`, `-distort Plane2Cylinder "fov_angle"`.

Both take one argument: `[fovAngle]`, the angular field of view across the width of the source image, in degrees. It
must be greater than `0` and at most `160`.

- The cylinder radius follows from it and the source width `W`: `W / fov` for Cylinder2Plane (the source width is an arc
  of the cylinder), `W / (2 * tan(fov / 2))` for Plane2Cylinder (the source is a plane at that distance from the axis,
  fov in radians).
- The centre of distortion is the centre of the source image, including its viewport offset (`imageViewportOffset`,
  ImageMagick's page offset). Without a best fit, the result has the same centre.
- ImageMagick's usage notes mention optional centre arguments, but ImageMagick 7 ignores everything after the first
  argument. Lens does the same: extra arguments are accepted and ignored.
- No arguments throw `InvalidArgumentsLength` (`"Cylinder2Plane : 'Needs at least 1 argument'"`), an angle outside
  `(0, 160]` throws `InvalidArgument` (`"Cylinder2Plane : Invalid FOV Angle"`).

The returned `distortion` is a `Cylinder2Plane` or `Plane2Cylinder` instance, with ImageMagick's internal coefficients
as the `c0`…`c5` properties: the angle in radians, the cylinder radius, the source centre of distortion and the result
centre of distortion.

## Invalid pixels

Cylinder2Plane has no invalid pixels: result pixels beyond the source map outside it and get the
[virtual pixel](/guide/basic-concepts/virtual-pixels-and-matte) color.

Plane2Cylinder can see only half of the cylinder: result columns more than a quarter of the circumference (`r * π/2`)
away from the centre would look at the plane from behind. As in ImageMagick, they are invalid and get the
[matte color](/guide/cheatsheet#matte-color), with a one output pixel wide anti-aliased band at this horizon (with
[supersampling](/guide/cheatsheet#supersampling), one pixel of the supersampled image). Between the horizon and the
source edges, the result shows the virtual pixels of the (infinite) source plane. The horizon only shows with angles
near the limit, or with a viewport wider than the best fit:

| `Plane2Cylinder [150]`, source viewport, red matte                              |
| ------------------------------------------------------------------------------- |
| ![Plane2Cylinder horizon](/images/examples/cylinder/plane2cylinder-horizon.png) |

## Output viewport

Without `viewport`, the result has the size and position of the source image, as with ImageMagick's `-distort`. With
`viewport: "bestFit"` (ImageMagick's `+distort`), both give ImageMagick's exact size at `(0, 0)`, and move the result
centre of distortion to the centre of that viewport (the mapping changes, as in ImageMagick), so that the two
distortions reverse each other:

- **Cylinder2Plane:** `ceil(2r * tan(fov / 2))` wide and `ceil(2 * centreY / cos(fov / 2))` high.
- **Plane2Cylinder:** `ceil(fov * r)` wide and `floor(2 * centreY)` high.

`centreY` is the source centre Y, including the source viewport offset, as in ImageMagick: with an offset the result is
taller. If this height is less than one pixel (an offset far above the origin), the best fit throws `InvalidArgument`
(ImageMagick fails without a message and returns the image unchanged).

::: info Source offset

Without a best fit, the source offset moves the centre of distortion but not the image: as in ImageMagick, the offset
is subtracted from the source lookup only in a best-fit distortion. See [source offset](/guide/basic-concepts/virtual-viewport#source-image-offset).

:::

## Resampling

Both work with [EWA](/guide/cheatsheet#ewa) and [interpolated](/guide/cheatsheet#interpolated-color-lookup)
resampling. The EWA ellipse follows ImageMagick's partial derivatives of each mapping. For Plane2Cylinder, ImageMagick's
`dv/dx` term is `v / (r * cos(x/r))`, where the exact value is `v * tan(x/r) / r` (`v` is the source row relative to
the centre); Lens keeps ImageMagick's term to match its output. It changes the shape of the ellipse away from the
centre row only.

::: warning Slow EWA near the Plane2Cylinder horizon

Close to the horizon, Plane2Cylinder looks at the plane almost edge-on: one result pixel covers a huge part of the
source plane, and the EWA ellipse grows with `1 / cos²(x/r)`. Resampling these pixels is very slow, in ImageMagick as
well (a 1024 px image with `[150]` and the source viewport takes about a minute in Lens and several minutes in single-threaded ImageMagick). The best-fit viewport stays
`(90 - fov/2)` degrees inside the horizon and is not affected. With a wider viewport, use
[interpolated color lookup](/guide/cheatsheet#interpolated-color-lookup) instead, possibly with
[supersampling](/guide/cheatsheet#supersampling).

:::

## Differences from ImageMagick

- A best fit whose height is less than one pixel throws `InvalidArgument`, where ImageMagick fails without a message
  and returns the image unchanged.

Otherwise both match ImageMagick's output on the [compare suite](/guide/what-is-lens#fidelity-to-imagemagick),
including ImageMagick's Plane2Cylinder EWA term.

---

## Links

- [Cylinder2Plane distortion](https://usage.imagemagick.org/distorts/#cylinder2plane) at ImageMagick docs.
- [Plane2Cylinder distortion](https://usage.imagemagick.org/distorts/#plane2cylinder) at ImageMagick docs.
