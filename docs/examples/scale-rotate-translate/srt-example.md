# ScaleRotateTranslate Distortion

In this example we will rotate, scale and move the following image with the
[ScaleRotateTranslate](/guide/distortions/scale-rotate-translate) distortion:

![Test table](/images/examples/affine/test-table.jpg)

Scale the image to 70% and rotate it by 30 degrees clockwise, around the image centre:

```ts
import {
  Canvas,
  distortUnwrap,
  makeCanvas,
  VirtualPixelMethod,
} from "@alxcube/lens";

// Load source image
const sourceImage = await Canvas.createFromUrl("test-table.jpg");

const image = await distortUnwrap(
  sourceImage,
  "ScaleRotateTranslate",
  [0.7, 30], // scale, angle
  {
    imageBackgroundColor: "#ff0",
    virtualPixelMethod: VirtualPixelMethod.BACKGROUND,
  }
);

// Display result
const canvas = makeCanvas(image.width, image.height, true);
canvas.getContext("2d").drawImage(image, 0, 0);
document.body.appendChild(canvas);
```

![Result without best fit](/images/examples/scale-rotate-translate/srt-1.jpg)

The output image has the size of the source image, so the corners are cut off. With the `bestFit` viewport the output
holds the whole result:

```ts
const image = await distortUnwrap(
  sourceImage,
  "ScaleRotateTranslate",
  [0.7, 30],
  {
    imageBackgroundColor: "#ff0",
    virtualPixelMethod: VirtualPixelMethod.BACKGROUND,
    viewport: "bestFit", // [!code ++]
  }
);
```

![Result with best fit](/images/examples/scale-rotate-translate/srt-2.jpg)

The centre doesn't have to be the image centre, and it can be moved. Here the top-left corner `(0, 0)` is the
centre: the image is scaled to 50%, rotated 20 degrees counter-clockwise around its corner, and the corner is moved
to the point `(360, 288)`:

```ts
const image = await distortUnwrap(
  sourceImage,
  "ScaleRotateTranslate",
  [0, 0, 0.5, 0.5, -20, 360, 288], // x, y, scaleX, scaleY, angle, newX, newY
  {
    imageBackgroundColor: "#ff0",
    virtualPixelMethod: VirtualPixelMethod.BACKGROUND,
  }
);
```

![Result with moved centre](/images/examples/scale-rotate-translate/srt-3.jpg)
