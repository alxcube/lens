# Shepards Distortion

Adapted examples from [ImageMagick docs](https://usage.imagemagick.org/distorts/#shepards).

A grid and a photo reshaped by moving a few control points with the [Shepards](/guide/distortions/shepards)
distortion.

## Moving points on a grid

```ts
import {
  Canvas,
  distortUnwrap,
  Shepards,
  toHTMLCanvasElement,
  VirtualPixelMethod,
} from "@alxcube/lens";

// Load source image (129x129)
const image = await Canvas.createFromUrl("grid.png");

const options = { virtualPixelMethod: VirtualPixelMethod.GRAY };

// The corners mapped onto themselves: pinned in place
const corners = [
  0, 0, 0, 0, 128, 0, 128, 0, 0, 128, 0, 128, 128, 128, 128, 128,
];

// The centre (64, 64) moved to (84, 44)
const drag = [64, 64, 84, 44];

// A single control point: the whole image moves (a translation)
const moved = await distortUnwrap(image, "Shepards", drag, options);

// With the corners pinned, only the area around the centre moves
const dragged = await distortUnwrap(
  image,
  "Shepards",
  [...corners, ...drag],
  options
);

// Two points on the middle row moved apart: the area between them stretches
const apart = await distortUnwrap(
  image,
  "Shepards",
  [...corners, 40, 64, 25, 64, 88, 64, 103, 64],
  options
);

for (const result of [moved, dragged, apart]) {
  document.body.appendChild(toHTMLCanvasElement(result));
}
```

| Source                                    | One control point                                    | Corners pinned                                         | Two points moved apart                                  |
| ----------------------------------------- | ---------------------------------------------------- | ------------------------------------------------------ | ------------------------------------------------------- |
| ![Grid](/images/examples/barrel/grid.png) | ![One point](/images/examples/shepards/drag-one.png) | ![Dragged](/images/examples/shepards/drag-power-2.png) | ![Two points](/images/examples/shepards/two-points.png) |

With a single control point, every pixel gets its displacement, and the gray virtual pixels show at the uncovered
edges. Pinned control points hold their area in place, and the image bends smoothly between them. Between the two
points moved apart, the image is stretched; around them it is compressed.

## Power

To set the power (ImageMagick's `-define shepards:power`, default `2`), create the `Shepards` mapper with it and pass
it instead of the distortion name and arguments:

```ts
for (const power of [1, 2, 4]) {
  const result = await distortUnwrap(
    image,
    new Shepards([...corners, ...drag], power),
    options
  );
  document.body.appendChild(toHTMLCanvasElement(result));
}
```

| Power `1`                                              | Power `2`                                              | Power `4`                                              |
| ------------------------------------------------------ | ------------------------------------------------------ | ------------------------------------------------------ |
| ![Power 1](/images/examples/shepards/drag-power-1.png) | ![Power 2](/images/examples/shepards/drag-power-2.png) | ![Power 4](/images/examples/shepards/drag-power-4.png) |

With power `1` the drag spreads over the whole image. The default, `2`, keeps it closer to the moved point, which
gets a sharp corner. With power `4` each area follows its nearest control point almost rigidly, and the image bends in
narrow bands between them.

## Reshaping a photo

```ts
// Load source image (210x210)
const photo = await Canvas.createFromUrl("boat.jpg");

// Corners and edge midpoints pinned
const pins = [
  0, 0, 0, 0, 209, 0, 209, 0, 0, 209, 0, 209, 209, 209, 209, 209, 105, 0, 105,
  0, 105, 209, 105, 209, 0, 105, 0, 105, 209, 105, 209, 105,
];

// The sails pulled up and right, the hull pushed down
const reshaped = await distortUnwrap(
  photo,
  "Shepards",
  [...pins, 90, 70, 120, 45, 80, 120, 80, 140],
  options
);
```

| Source                             | Reshaped                                        |
| ---------------------------------- | ----------------------------------------------- |
| ![Boat](/images/examples/boat.jpg) | ![Reshaped](/images/examples/shepards/boat.png) |
