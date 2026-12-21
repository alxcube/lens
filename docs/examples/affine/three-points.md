# Three Points Affine Distortion

In this example we apply a 3-point affine distortion to this image:

![Test table](/images/examples/affine/test-table.jpg)

With 3 control points the distortion scales, rotates, translates and shears the image:

```ts
import {
  Canvas,
  distortUnwrap,
  makeCanvas,
  VirtualPixelMethod,
} from "@alxcube/lens";

// Load source image
const sourceImage = await Canvas.createFromUrl("test-table.jpg");

const controlPoints = [0, 0, 80, 50, 100, 0, 125, 80, 0, 100, 70, 100];
const image = await distortUnwrap(sourceImage, "Affine", controlPoints, {
  imageBackgroundColor: "#ff0",
  virtualPixelMethod: VirtualPixelMethod.BACKGROUND,
});

// Display result
const canvas = makeCanvas(image.width, image.height, true);
canvas.getContext("2d").drawImage(image, 0, 0);
document.body.appendChild(canvas);
```

![Result without best fit](/images/examples/affine/affine-3-points-1.png)

The virtual pixels are yellow here, to show the size of the output image.

Now the same distortion with the best-fit viewport:

```ts
import {
  Canvas,
  distortUnwrap,
  makeCanvas,
  VirtualPixelMethod,
} from "@alxcube/lens";

// Load source image
const sourceImage = await Canvas.createFromUrl("test-table.jpg");

const controlPoints = [0, 0, 80, 50, 100, 0, 125, 80, 0, 100, 70, 100];
const image = await distortUnwrap(sourceImage, "Affine", controlPoints, {
  imageBackgroundColor: "#ff0",
  virtualPixelMethod: VirtualPixelMethod.BACKGROUND,
  viewport: "bestFit", // [!code ++]
});

// Display result
const canvas = makeCanvas(image.width, image.height, true);
canvas.getContext("2d").drawImage(image, 0, 0);
document.body.appendChild(canvas);
```

The result:

![Result with best fit](/images/examples/affine/affine-3-points-2.png)
