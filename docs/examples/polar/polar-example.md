# Polar Distortion

Adapted examples from [ImageMagick docs](https://imagemagick.org/Usage/distorts/#polar).

A photo wrapped around a centre and unrolled again with the [Polar and DePolar](/guide/distortions/polar)
distortions.

## Polar

```ts
import {
  Canvas,
  distortUnwrap,
  toHTMLCanvasElement,
  VirtualPixelMethod,
} from "@alxcube/lens";

// Load source image (210x210)
const image = await Canvas.createFromUrl("butterfly.jpg");

// The image wraps around without a seam, the area outside the circle is transparent
const options = {
  virtualPixelMethod: VirtualPixelMethod.HORIZONTAL_TILE,
  imageBackgroundColor: "transparent",
  viewport: "bestFit" as const,
};

// Rmax 0: the circle touches the closest image edge (radius 105)
const polar = await distortUnwrap(image, "Polar", [0], options);

// Ring from radius 35 to 105 around the image centre, over the lower half circle
const halfRing = await distortUnwrap(
  image,
  "Polar",
  [105, 35, 105, 105, -90, 90],
  { ...options, virtualPixelMethod: VirtualPixelMethod.TRANSPARENT }
);

for (const result of [polar, halfRing]) {
  document.body.appendChild(toHTMLCanvasElement(result));
}
```

| Source                                    | `Polar [0]`                                | `Polar [105, 35, 105, 105, -90, 90]`                      |
| ----------------------------------------- | ------------------------------------------ | --------------------------------------------------------- |
| ![Source](/images/examples/butterfly.jpg) | ![Polar](/images/examples/polar/polar.png) | ![Polar half ring](/images/examples/polar/polar-half.png) |

The top row of the source is at the centre (`Rmin`), the bottom row on the outer circle. With `[0]` (fewer than 2
arguments) the best-fit result is centred on the origin of the virtual canvas, as in ImageMagick. In the half ring the
source is squeezed into 180 degrees; with `TRANSPARENT` virtual pixels the other half stays empty (with
`HORIZONTAL_TILE` it would repeat the image).

## DePolar and back

DePolar unrolls the circle into a strip. With the best-fit viewport the strip is as wide as the circumference at the
middle radius, so a Polar distortion of the strip, with the same radius and centre, restores the circle:

```ts
// 330x105 strip: angles from -180 to 180 degrees left to right, radius 0 to 105 top to bottom
const unrolled = await distortUnwrap(image, "DePolar", [0], {
  viewport: "bestFit",
});

// Back to the 210x210 circle
const restored = await distortUnwrap(unrolled, "Polar", [105, 0, 105, 105], {
  virtualPixelMethod: VirtualPixelMethod.HORIZONTAL_TILE,
  imageBackgroundColor: "transparent",
  viewport: { x: 0, y: 0, width: 210, height: 210 },
});
```

| `DePolar [0]`                                  | Polar of the strip                                               |
| ---------------------------------------------- | ---------------------------------------------------------------- |
| ![DePolar](/images/examples/polar/depolar.png) | ![DePolar, then Polar](/images/examples/polar/depolar-polar.png) |

The corners of the source are outside the circle, so they are lost. Use `Rmax -1` (the furthest corner) to keep the
whole image in the strip.
