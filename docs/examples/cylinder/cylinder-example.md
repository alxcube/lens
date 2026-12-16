# Cylinder Distortion

Adapted examples from [ImageMagick docs](https://imagemagick.org/Usage/distorts/#cylinder2plane).

A grid and a photo projected between a plane and a cylinder with the
[Cylinder2Plane and Plane2Cylinder](/guide/distortions/cylinder) distortions.

## Plane to cylinder and back

```ts
import {
  Canvas,
  distortUnwrap,
  toHTMLCanvasElement,
  VirtualPixelMethod,
} from "@alxcube/lens";

// Load source image (129x129)
const image = await Canvas.createFromUrl("grid.png");

const options = {
  virtualPixelMethod: VirtualPixelMethod.GRAY,
  viewport: "bestFit" as const,
};

// The grid wrapped around a cylinder, 90 degrees across its width
const wrapped = await distortUnwrap(image, "Plane2Cylinder", [90], options);

// The grid taken as a cylinder surface, flattened
const flattened = await distortUnwrap(image, "Cylinder2Plane", [90], options);

// 150 degrees, source viewport: the sides are behind the horizon (matte color)
const horizon = await distortUnwrap(image, "Plane2Cylinder", [150], {
  virtualPixelMethod: VirtualPixelMethod.GRAY,
  matteColor: "#ff6666",
});

for (const result of [wrapped, flattened, horizon]) {
  document.body.appendChild(toHTMLCanvasElement(result));
}
```

| Source                                    | `Plane2Cylinder [90]`                                           | `Cylinder2Plane [90]`                                           | `Plane2Cylinder [150]`                                                          |
| ----------------------------------------- | --------------------------------------------------------------- | --------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| ![Grid](/images/examples/barrel/grid.png) | ![Plane2Cylinder](/images/examples/cylinder/plane2cylinder.png) | ![Cylinder2Plane](/images/examples/cylinder/cylinder2plane.png) | ![Plane2Cylinder horizon](/images/examples/cylinder/plane2cylinder-horizon.png) |

Plane2Cylinder compresses the sides and bends the rows towards the centre row; Cylinder2Plane stretches the sides and
bends the rows away from it. Both leave the centre of the image unchanged. With 150 degrees, Plane2Cylinder shows the
gray virtual pixels of the plane beyond the image edges, and the matte color behind the horizon, a quarter of the
cylinder circumference from the centre.

## Round trip

With the same angle, Cylinder2Plane reverses Plane2Cylinder:

```ts
// Load source image (210x210)
const photo = await Canvas.createFromUrl("boat.jpg");

// 154x210: the photo on a cylinder, 100 degrees across
const onCylinder = await distortUnwrap(photo, "Plane2Cylinder", [100], options);

// Flattened again. The best fit would be taller (ceil(2 * 105 / cos(50°)) = 327 px),
// so use a 210x210 viewport around the centre of distortion (77, 105).
const restored = await distortUnwrap(onCylinder, "Cylinder2Plane", [100], {
  virtualPixelMethod: VirtualPixelMethod.GRAY,
  viewport: { x: -28, y: 0, width: 210, height: 210 },
});
```

| Source                             | `Plane2Cylinder [100]`                                               | `Cylinder2Plane [100]` of it                                 |
| ---------------------------------- | -------------------------------------------------------------------- | ------------------------------------------------------------ |
| ![Boat](/images/examples/boat.jpg) | ![Plane2Cylinder](/images/examples/cylinder/boat-plane2cylinder.png) | ![Round trip](/images/examples/cylinder/boat-round-trip.png) |

The restored photo differs from the source only by resampling blur.
