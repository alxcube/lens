# Virtual Pixels and Matte

[[toc]]

## Virtual Pixels and Tiling

A mapped point may miss the source image and land beside it, or far away from it. Lens, like ImageMagick, pretends
that the source image is surrounded by an infinite 'virtual' surface, defined by the virtual pixel method (the
`virtualPixelMethod` option, `TRANSPARENT` by default).

This is also useful for generating distorted, or even undistorted, tile patterns of the source image.

## Supported Virtual Pixel Methods

::: tip
See the effect of each virtual pixel method in the
[ImageMagick docs](https://www.imagemagick.org/Usage/misc/#virtual-pixel).
:::

Lens supports these [virtual pixel methods](/api/virtual-pixel-method), all of ImageMagick's except `Dither` and
`CheckerTile`:

- `BACKGROUND`: the image background color (`imageBackgroundColor`).
- `EDGE`: the color of the nearest edge pixel.
- `TILE`: the image is tiled infinitely in all directions.
- `MIRROR`: like `TILE`, but each next tile is mirrored.
- `RANDOM`: a random pixel color from the image.
- `TRANSPARENT`, `BLACK`, `GRAY`, `WHITE`: a fixed color.
- `HORIZONTAL_TILE`: the image is tiled horizontally only; above and below the tiles is the background color. Useful
  for a [full circle Arc](/guide/distortions/arc#arc-into-full-circle-rings) and for
  [Polar](/guide/distortions/polar).
- `HORIZONTAL_TILE_EDGE`: the image is tiled horizontally; above and below, the top and bottom edge rows are
  repeated.
- `VERTICAL_TILE`: the image is tiled vertically only; left and right of the tiles is the background color.
- `VERTICAL_TILE_EDGE`: the image is tiled vertically; left and right, the side edge columns are repeated.

## Invalid Distortion Pixels (Matte)

Sometimes a destination pixel doesn't map to any point of the source plane, not even a virtual pixel. This happens
with distortions that model 3D space, when the view ray of the pixel never hits the plane of the image: the mapping is
mathematically undefined. Such pixels get the `matteColor` (transparent by default).

For example, the 'sky' above the horizon of a [Perspective](/guide/distortions/perspective) distortion is undefined
(strictly, it maps to a point behind the viewer), so it gets the matte color. The same applies behind the horizon of
[Plane2Cylinder](/guide/distortions/cylinder) and where [BilinearForward](/guide/distortions/bilinear) has no
solution.

Perspective and Plane2Cylinder also anti-alias the pixels next to their horizon, by blending the resampled color with
the matte color.

---

## Links

- [Virtual Pixels details](https://www.imagemagick.org/Usage/misc/#virtual-pixel) at
  ImageMagick docs.
- [Virtual Pixels section](https://www.imagemagick.org/Usage/distorts/#distort_virtual)
  at ImageMagick Distort docs.
- [Invalid Distortions Pixels section](https://www.imagemagick.org/Usage/distorts/#distort_invalid)
  at ImageMagick Distort docs.
