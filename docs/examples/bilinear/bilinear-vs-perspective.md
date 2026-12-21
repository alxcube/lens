# Bilinear vs Perspective

Adapted example from [ImageMagick docs](https://usage.imagemagick.org/distorts/#bilinear).

The same four control points, applied to a grid with diagonals and a circle, with the
[Perspective](/guide/distortions/perspective), [BilinearForward](/guide/distortions/bilinear) and
[BilinearReverse](/guide/distortions/bilinear) distortions:

```ts
import {
  Canvas,
  distortUnwrap,
  toHTMLCanvasElement,
  VirtualPixelMethod,
} from "@alxcube/lens";

// Load source image
const image = await Canvas.createFromUrl("grid.png");

// prettier-ignore
const controlPoints = [
  0, 0,       26, 0,
  128, 0,     114, 23,
  128, 128,   128, 100,
  0, 128,     0, 123,
];

for (const distortion of [
  "Perspective",
  "BilinearForward",
  "BilinearReverse",
] as const) {
  const result = await distortUnwrap(image, distortion, controlPoints, {
    virtualPixelMethod: VirtualPixelMethod.GRAY,
  });
  document.body.appendChild(toHTMLCanvasElement(result));
}
```

| Source                                      | Perspective                                               | BilinearForward                                                    | BilinearReverse                                                    |
| ------------------------------------------- | --------------------------------------------------------- | ------------------------------------------------------------------ | ------------------------------------------------------------------ |
| ![Grid](/images/examples/bilinear/grid.png) | ![Perspective](/images/examples/bilinear/perspective.png) | ![BilinearForward](/images/examples/bilinear/bilinear-forward.png) | ![BilinearReverse](/images/examples/bilinear/bilinear-reverse.png) |

- **Perspective** keeps every straight line straight, including the diagonals, but the grid cells get smaller
  towards the far side.
- **BilinearForward** keeps the grid lines straight and the cells evenly spaced along each edge, but the diagonals and
  the circle are bent.
- **BilinearReverse** keeps lines of the _result_ straight instead, so the grid lines are bent. The four corners map
  exactly with both bilinear distortions.

## Invalid area

BilinearForward has no solution for some result pixels when the quadrilateral is strongly distorted. Those pixels get
the matte color:

```ts
// prettier-ignore
const controlPoints = [
  0, 0,       20, 30,
  128, 0,     110, 0,
  128, 128,   128, 128,
  0, 128,     0, 90,
];
const result = await distortUnwrap(image, "BilinearForward", controlPoints, {
  virtualPixelMethod: VirtualPixelMethod.GRAY,
  matteColor: "#f88",
  viewport: { x: -32, y: -32, width: 192, height: 192 },
});
```

![BilinearForward with an invalid area](/images/examples/bilinear/bilinear-forward-invalid.png)
