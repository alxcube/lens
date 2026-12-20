# Polar Distortions

The Polar and DePolar distortions convert between Cartesian and polar coordinates.

- **Polar** wraps the source image around a centre: the source rows become rings (the top row at the inner radius
  `Rmin`, the bottom row at the outer radius `Rmax`), and the source columns become angles (the centre column at the
  middle of the angle range).
- **DePolar** is its reverse: it unrolls the rings around a centre into rows (`Rmin` at the top, `Rmax` at the bottom),
  and the angles into columns.

```ts
// Wrap the image into a circle that fits the image, best-fit viewport
const polar = await distort(image, "Polar", [0], { viewport: "bestFit" });
// Unroll the largest circle that fits the image into a strip
const unrolled = await distort(image, "DePolar", [0], { viewport: "bestFit" });
```

| Source                                    | `Polar [0]`, best fit                      | `Polar [105, 35, 105, 105, -90, 90]`, best fit            | `DePolar [0]`, best fit                        |
| ----------------------------------------- | ------------------------------------------ | --------------------------------------------------------- | ---------------------------------------------- |
| ![Source](/images/examples/butterfly.jpg) | ![Polar](/images/examples/polar/polar.png) | ![Polar half ring](/images/examples/polar/polar-half.png) | ![DePolar](/images/examples/polar/depolar.png) |

See the [Polar example](/examples/polar/polar-example) for more, including a DePolar → Polar round trip.

## Arguments

ImageMagick: `-distort Polar "Rmax [Rmin [CenterX,CenterY [StartAngle [EndAngle]]]]"`, and the same for `DePolar`.

Both take the same arguments, all optional: `[Rmax, Rmin, CenterX, CenterY, StartAngle, EndAngle]`.

| Argument               | Default                    | Meaning                                                                                                             |
| ---------------------- | -------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `Rmax`                 | `0`                        | Outer radius. `0`: distance from the centre to the closest image edge. `-1`: distance to the furthest image corner. |
| `Rmin`                 | `0`                        | Inner radius.                                                                                                       |
| `CenterX, CenterY`     | centre of the source image | Centre of the polar coordinates, in source image coordinates (both or none).                                        |
| `StartAngle, EndAngle` | `-180, 180`                | Angle range in degrees. `0` points down, `90` right, `±180` up.                                                     |

- The centre defaults to the centre of the source image, including its viewport offset (`imageViewportOffset`,
  ImageMagick's page offset).
- With only `StartAngle`, or with equal angles, the range is a full circle starting at that angle. `EndAngle` may be
  smaller than `StartAngle`, which mirrors the image.
- 3 arguments, or more than 6 (Polar) or 8 (DePolar), throw `InvalidArgumentsLength`. Like ImageMagick, DePolar accepts
  7 or 8 arguments and ignores the extra two.
- `Rmax` that is negative (other than `-1`) or `0` after the special values, a negative `Rmin`, or `Rmax <= Rmin` throw
  `InvalidArgument` (`"Polar : Invalid Radius"`).

The returned `distortion` is a `Polar` or `DePolar` instance, with ImageMagick's internal coefficients as the `c0`…`c7`
properties (`c0`…`c5` are the arguments with the defaults applied and the angles in radians, `c6` and `c7` the angle and
radius ratios).

Polar has no invalid pixels: result pixels outside `Rmin..Rmax` or outside the angle range map outside the source
image and get the [virtual pixel](/guide/basic-concepts/virtual-pixels-and-matte) color. ImageMagick recommends
`VirtualPixelMethod.HORIZONTAL_TILE` for Polar: the image then joins without a seam where the angle range wraps
around, and the areas inside `Rmin` and outside `Rmax` get the background color.

## Output viewport

Without `viewport`, the result has the size and position of the source image, as with ImageMagick's `-distort`. With
`viewport: "bestFit"` (ImageMagick's `+distort`):

- **Polar** gives the square around the outer circle. With fewer than 2 arguments, ImageMagick also moves the centre to
  the origin `(0, 0)`, so the result is centred on the origin of the virtual canvas (for example `212x212-106-106` for a
  210 px image). Lens does the same.
- **DePolar** gives ImageMagick's exact size at `(0, 0)`: `ceil(Rmax - Rmin)` rows high, and as wide as the
  circumference at the middle radius, `ceil((Rmax - Rmin) * angleRange / 2)` (angle range in radians). The mapping is
  rescaled to that size, so a full circle unrolls into a strip that tiles horizontally. A best fit with
  `EndAngle < StartAngle` has no width and throws `InvalidArgument` (ImageMagick fails without a message and returns
  the image unchanged).

::: info Offsets

- **Source offset without a best fit:** the offset moves the default centre but not the image: as in ImageMagick, the
  offset is subtracted from the source lookup only in a best-fit distortion. See [source offset](/guide/basic-concepts/virtual-viewport#source-image-offset).
- **DePolar with a custom viewport offset:** as in ImageMagick, DePolar ignores the offset of the output viewport in
  the mapping (it maps output columns from 0), so the offset only moves the result on the virtual canvas.

:::

## Resampling

Both work with [EWA](/guide/cheatsheet#ewa) and [interpolated](/guide/cheatsheet#interpolated-color-lookup)
resampling.

- **Polar** scales the EWA ellipse along the radius and the angle, as ImageMagick does: radially by the radius ratio,
  tangentially by `c6 / (2π * r)`. Note that this is ImageMagick's formula, which is smaller than the exact tangential
  scale `c6 / r`; Lens keeps it to match ImageMagick's output.
- **DePolar** uses a unit ellipse, as ImageMagick does ("derivatives are useless"), so EWA does no area resampling
  there. To reduce aliasing where DePolar compresses the image, use [supersampling](/guide/cheatsheet#supersampling).

## Differences from ImageMagick

- A DePolar best fit with `EndAngle < StartAngle` throws `InvalidArgument`, where ImageMagick fails without a message
  and returns the image unchanged.

Otherwise both match ImageMagick's output on the [compare suite](/guide/what-is-lens#fidelity-to-imagemagick),
including ImageMagick's tangential EWA scale for Polar.

---

## Links

- [Polar distortion](https://usage.imagemagick.org/distorts/#polar) at ImageMagick docs.
- [DePolar distortion](https://usage.imagemagick.org/distorts/#depolar) at ImageMagick docs.
- [Polar coordinate system](https://en.wikipedia.org/wiki/Polar_coordinate_system) at Wikipedia.
