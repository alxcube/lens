# One Point Affine Distortion

In this example we apply a 1-point affine distortion to this image:

![Test table](/images/examples/affine/test-table.jpg)

A single control point moves the origin from (0, 0) to (100, 100):

```ts
import { Canvas, distortUnwrap, makeCanvas } from "@alxcube/lens";

// Load source image
const sourceImage = await Canvas.createFromUrl("test-table.jpg");

const controlPoint = [0, 0, 100, 100]; // translate x and y by 100px
const image = await distortUnwrap(sourceImage, "Affine", controlPoint);

// Display result
const canvas = makeCanvas(image.width, image.height, true);
canvas.getContext("2d").drawImage(image, 0, 0);
document.body.appendChild(canvas);
```

![Result without best fit](/images/examples/affine/affine-1-point-1.png)

The image moved, but part of it disappeared: the distorted image has the same viewport as the source image. Let's do
the same with the best-fit viewport:

```ts
import { Canvas, distortUnwrap, makeCanvas } from "@alxcube/lens";

// Load source image
const sourceImage = await Canvas.createFromUrl("test-table.jpg");

const controlPoint = [0, 0, 100, 100]; // translate x and y by 100px
const image = await distortUnwrap(sourceImage, "Affine", controlPoint, {
  viewport: "bestFit",
});

// Display result
const canvas = makeCanvas(image.width, image.height, true);
canvas.getContext("2d").drawImage(image, 0, 0);
document.body.appendChild(canvas);
```

![Result with best fit](/images/examples/affine/affine-1-point-2.png)

It looks like nothing changed, but two things did. The image is slightly smoother, because it was resampled. More
importantly, its virtual viewport moved, so you can use it to put the image in the right place when you compose it with
other images.
