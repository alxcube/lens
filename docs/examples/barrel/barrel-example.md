# Barrel Distortion

Adapted example from [ImageMagick docs](https://usage.imagemagick.org/distorts/#barrel).

A grid with diagonals and a circle, distorted with the [Barrel and BarrelInverse](/guide/distortions/barrel)
distortions:

```ts
import {
  Canvas,
  distortUnwrap,
  toHTMLCanvasElement,
  VirtualPixelMethod,
} from "@alxcube/lens";

// Load source image
const image = await Canvas.createFromUrl("grid.png");

const options = { virtualPixelMethod: VirtualPixelMethod.GRAY };

// Barrel: straight lines bulge outwards
const barrel = await distortUnwrap(image, "Barrel", [0.2, 0, 0], options);

// Pincushion: straight lines bend inwards
const pincushion = await distortUnwrap(image, "Barrel", [-0.1, 0, 0], options);

// The inverse form, close to the inverse of Barrel [0.1, 0, 0]
const inverse = await distortUnwrap(
  image,
  "BarrelInverse",
  [0.1, 0, 0],
  options
);

for (const result of [barrel, pincushion, inverse]) {
  document.body.appendChild(toHTMLCanvasElement(result));
}
```

| Source                                    | Barrel                                        | Pincushion                                            | BarrelInverse                                                |
| ----------------------------------------- | --------------------------------------------- | ----------------------------------------------------- | ------------------------------------------------------------ |
| ![Grid](/images/examples/barrel/grid.png) | ![Barrel](/images/examples/barrel/barrel.png) | ![Pincushion](/images/examples/barrel/pincushion.png) | ![BarrelInverse](/images/examples/barrel/barrel-inverse.png) |

With the 3 argument form, `D` is `1 - (A + B + C)`, so the image keeps its size at the normalised radius 1 (the middle
of each edge of this square image), and the corners move.

## Separate X and Y coefficients

With 8 arguments, the X and Y coordinates get their own coefficients. Here the X axis is distorted like a barrel and
enlarged (`Dx = 0.7`), and the Y axis like a pincushion and shrunk (`Dy = 1.2`):

```ts
const result = await distortUnwrap(
  image,
  "Barrel",
  [0, 0, 0.3, 0.7, 0, 0, -0.2, 1.2],
  options
);
```

![Barrel with separate X and Y coefficients](/images/examples/barrel/barrel-xy.png)

## Custom centre

The last two arguments move the centre of the distortion, here to the top-left quarter of the image:

```ts
const result = await distortUnwrap(
  image,
  "Barrel",
  [0.2, 0, 0, 32, 32],
  options
);
```

![Barrel with a custom centre](/images/examples/barrel/barrel-centre.png)
