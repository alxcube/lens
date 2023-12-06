# Two Points Affine Distortion

In this example we will apply 2-points affine distortion to the following image:

![Test table](/images/examples/affine/test-table.jpg)

Apply affine distortion with 2 control points (apply scaling, rotation and translation):

```ts
import {
  Canvas,
  distortUnwrap,
  makeCanvas,
  VirtualPixelMethod,
} from "@alxcube/lens";

// Load source image
const sourceImage = await Canvas.createFromUrl("test-table.jpg");

const controlPoints = [0, 0, 50, 50, 100, 0, 100, 60];
const image = await distortUnwrap(sourceImage, "Affine", controlPoints, {
  imageBackgroundColor: "#ff0",
  imageVirtualPixelMethod: VirtualPixelMethod.BACKGROUND,
});

// Display result
const canvas = makeCanvas(image.width, image.height, true);
canvas.getContext("2d").drawImage(image, 0, 0);
document.body.appendChild(canvas);
```

![Result without best fit](/images/examples/affine/affine-2-points-1.png)

I set virtual pixels to yellow color for better understanding output image size.

And now apply the same transform, but with bestFit option:

```ts
import {
  Canvas,
  distortUnwrap,
  makeCanvas,
  VirtualPixelMethod,
} from "@alxcube/lens";

// Load source image
const sourceImage = await Canvas.createFromUrl("test-table.jpg");

const controlPoints = [0, 0, 50, 50, 100, 0, 100, 60];
const image = await distortUnwrap(sourceImage, "Affine", controlPoints, {
  imageBackgroundColor: "#ff0",
  imageVirtualPixelMethod: VirtualPixelMethod.BACKGROUND,
  viewport: "bestFit", // [!code ++]
});

// Display result
const canvas = makeCanvas(image.width, image.height, true);
canvas.getContext("2d").drawImage(image, 0, 0);
document.body.appendChild(canvas);
```

We will get following result:

![Result with best fit](/images/examples/affine/affine-2-points-2.png)
