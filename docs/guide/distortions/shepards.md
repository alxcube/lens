# Shepards Distortion

The Shepards distortion moves the image around a set of control points, like dragging points on a rubber sheet. Each
control point moves the destination pixels around it by its own displacement; between the control points, the
displacement is an average of all of them, weighted by the inverse distance to each control point (Shepard's method,
also known as inverse distance weighting). Unlike the other control-point distortions, it doesn't fit a global formula
(affine, perspective, polynomial) to the points, so even many points with very different displacements give a smooth,
local result.

For a result pixel at $(x, y)$ and control points $(u_k, v_k) \to (x_k, y_k)$, with power $p$:

$$
w_k = \frac{1}{\max\left(1, \left((x - x_k)^2 + (y - y_k)^2\right)^{p/2}\right)}
$$

$$
u = x + \frac{\sum_k w_k (u_k - x_k)}{\sum_k w_k} \qquad v = y + \frac{\sum_k w_k (v_k - y_k)}{\sum_k w_k}
$$

As in ImageMagick, a weight is capped at `1` within one pixel of a control point, so a result pixel on a control point
isn't a singularity: it maps close to (not exactly onto) its source point, as the other control points still pull a
little.

```ts
// Pin the corners of a 129x129 image and drag its centre up and right
const corners = [
  0, 0, 0, 0, 128, 0, 128, 0, 0, 128, 0, 128, 128, 128, 128, 128,
];
const drag = [64, 64, 84, 44];
const { image: result } = await distort(image, "Shepards", [
  ...corners,
  ...drag,
]);
```

| Source                                    | Centre dragged, corners pinned                         | Two points moved apart, corners pinned                  |
| ----------------------------------------- | ------------------------------------------------------ | ------------------------------------------------------- |
| ![Grid](/images/examples/barrel/grid.png) | ![Dragged](/images/examples/shepards/drag-power-2.png) | ![Two points](/images/examples/shepards/two-points.png) |

See the [Shepards example](/examples/shepards/shepards-example) for more.

## Arguments

Control points `[u0, v0, x0, y0, ..., uN, vN, xN, yN]`, the same as for [Affine](/guide/distortions/affine) and
[Perspective](/guide/distortions/perspective): `(u, v)` is a source image point, `(x, y)` the result image point it
moves to. At least one control point is required; a number of arguments that isn't a multiple of 4 (see the power below)
throws `InvalidArgumentsLength`, as ImageMagick does.

A single control point gives a plain translation by its displacement. To keep parts of the image in place, add control
points that map onto themselves (pin them), such as the image corners: without them, the whole image moves with the
nearest control points.

### Power

The power `p` (ImageMagick's `-define shepards:power`, default `2`, inverse squared distance) sets how local the effect
of each control point is. Lens takes it as an optional last argument, after the control points:

```ts
// IM: magick in.png -define shepards:power=4 -distort Shepards "..." out.png
await distort(image, "Shepards", [...controlPoints, 4]);
```

The power is recognised by the number of arguments: `4N + 1` (ImageMagick has no such argument and rejects that
count). It must be greater than `0`, otherwise `InvalidArgument` is thrown, as ImageMagick does. A
[`Shepards`](/api/reverse-pixel-mapper) mapper can also be created directly: `new Shepards(controlPoints, power)`,
and passed to `distort()` instead of a distortion name.

| Power `1`                                              | Power `2` (default)                                    | Power `4`                                              |
| ------------------------------------------------------ | ------------------------------------------------------ | ------------------------------------------------------ |
| ![Power 1](/images/examples/shepards/drag-power-1.png) | ![Power 2](/images/examples/shepards/drag-power-2.png) | ![Power 4](/images/examples/shepards/drag-power-4.png) |

A low power spreads each displacement far across the image, a high power keeps it close to its control point, with
flatter areas in between (each area follows its nearest control point).

The returned `distortion` is a `Shepards` instance, with the `controlPoints` and `power` it was created with.

## Performance

Every result pixel sums over all control points, so the time grows linearly with their number. With the default power,
a few dozen control points cost little next to the color lookup: on a 1024×1024 image, 4 and 16 control points take
about as long as a Perspective distortion (5% and 20% more with interpolated lookup, less with EWA, as the EWA ellipse
is constant). Any other power needs a `pow()` call per control point and pixel, which is slower: 16 control points with
power `3` take about 2.5 times as long as Perspective with interpolated lookup.

## Resampling

Works with [EWA](/guide/cheatsheet#ewa) and [interpolated](/guide/cheatsheet#interpolated-color-lookup) resampling.
ImageMagick can't compute the partial derivatives of Shepard's method and never scales its EWA filter for it, so Lens
uses the identity: EWA filters as for an unscaled image, with no extra blur where the image is compressed. Both match
ImageMagick. Where control points squeeze the image a lot, use [supersampling](/guide/cheatsheet#supersampling) to
reduce aliasing.

## Output viewport

ImageMagick can't compute a best-fit viewport for this distortion, so `viewport: "bestFit"` (ImageMagick's `+distort`)
gives an image of the source size, as without it. Use a [custom viewport](/guide/cheatsheet#custom-output-viewport) to
see more of the result.

::: info Deviation with a source offset
With `imageViewportOffset`, Lens looks up the source image at the offset position, so the image moves with the offset.
ImageMagick only subtracts the page offset from the lookup when it computes a best-fit viewport, which it never does for
this distortion, so there the page offset doesn't move the image. To get ImageMagick's output, leave
`imageViewportOffset` out (the control points are in virtual canvas coordinates in both).
:::

---

## Links

- [Shepards distortion](https://imagemagick.org/Usage/distorts/#shepards) at ImageMagick docs.
- [Inverse distance weighting](https://en.wikipedia.org/wiki/Inverse_distance_weighting) at Wikipedia.
