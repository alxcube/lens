# Arc Distortion

The Arc distortion curves an image into an arc, or into a full circle or ring. The top edge of the image becomes the
outer edge of the arc.

```ts
const result = await distort(image, "Arc", [90]);
```

| Source                                            | `Arc [90]`                                         | `Arc [360]`                                          |
| ------------------------------------------------- | -------------------------------------------------- | ---------------------------------------------------- |
| ![Text](/images/examples/arc/arc-text-source.png) | ![Arc 90](/images/examples/arc/arc-text-90deg.png) | ![Arc 360](/images/examples/arc/arc-text-360deg.png) |

See the [Arc Text](/examples/arc/arc-text) and [Drawing a Radiation Sign](/examples/arc/draw-radiation-sign)
examples.

[[toc]]

## Arguments

ImageMagick: `-distort Arc "arc_angle rotate_angle top_radius bottom_radius"`.

`[arcAngle, rotationAngle, outerRadius, innerRadius]`. Only the first argument is required; the others can be added
in this order.

| Argument        | Default               | Meaning                                                      |
| --------------- | --------------------- | ------------------------------------------------------------ |
| `arcAngle`      | (required)            | The angle, in degrees, over which the image width is curved. |
| `rotationAngle` | `0`                   | Rotates the result around the centre of the arc, in degrees. |
| `outerRadius`   | from the image width  | The radius of the top edge of the image.                     |
| `innerRadius`   | from the image aspect | The radius of the bottom edge of the image.                  |

- With the angle only, Arc keeps the scale of the image as much as possible: the horizontal centre line of the image
  gets the radius at which its length fits the arc angle, and the image keeps its aspect ratio. The larger the angle,
  the smaller and tighter the radius. With a large angle, the bottom edge reaches the centre of the arc, and the lower
  part of the image disappears beyond it.
- `outerRadius` sets the radius of the top edge instead. The image still keeps its aspect ratio, scaled to fit.
- `innerRadius` also sets the radius of the bottom edge, which gives you full control of the width of the ring. The
  image aspect ratio is then no longer kept. With `innerRadius` `0` the image fills the whole circle, with its bottom
  edge wrapped at the centre.

An `arcAngle` below `1e-12` (ImageMagick's `MagickEpsilon`) or an `outerRadius` below it throws `InvalidArgument`, and
so do equal inner and outer radii. The returned `distortion` is an `Arc` instance.

```ts
const result = await distort(image, "Arc", [
  arcAngle,
  rotationAngle,
  outerRadius,
  innerRadius,
]);
```

## Output viewport

Arc always uses its best-fit viewport, whatever the `viewport` option: the result holds the whole arc, plus a pixel
on each side for anti-aliasing. A viewport you provide is used instead:

```ts {2}
const result = await distort(image, "Arc", [90], {
  viewport: { x1: -10, y1: -10, x2: 10, y2: 10 },
});
```

The centre of the arc is at `(0, 0)` of the virtual canvas. It is always on a pixel corner, so a full circle is an
even number of pixels wide. To find the centre in the result image, use its viewport offset:

```ts
const { image } = await distort(sourceImage, "Arc", args);
const viewport = image.getViewport();
const arcCenterX = -viewport.x1;
const arcCenterY = -viewport.y1;
```

::: tip
See [Arc Center Point Placement](https://www.imagemagick.org/Usage/distorts/#arc_center) at ImageMagick docs.
:::

## Arc into full circle rings

Long images, like lines of text, arc a lot better over large angles, and can be wrapped into rings.

For a full circle, use the `HORIZONTAL_TILE` virtual pixel method, to hide the small seam where the two image edges
meet:

```ts {6}
import { distort, VirtualPixelMethod } from "@alxcube/lens";

// ...

const result = await distort(image, "Arc", [360], {
  virtualPixelMethod: VirtualPixelMethod.HORIZONTAL_TILE,
});
```

## Resampling

Works with [EWA](/guide/cheatsheet#ewa) and [interpolated](/guide/cheatsheet#interpolated-color-lookup) resampling.
The EWA ellipse follows the radial and angular scale of the arc at every pixel.

## Differences from ImageMagick

None known: Lens matches ImageMagick's output on the [compare suite](/guide/what-is-lens#fidelity-to-imagemagick),
including the [source offset](/guide/basic-concepts/virtual-viewport#source-image-offset), which ImageMagick never
subtracts for Arc.

---

## Links

- [Arc distortion](https://www.imagemagick.org/Usage/distorts/#arc) at ImageMagick docs.
