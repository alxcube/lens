# Straightening a Scan with RigidAffine

Here is a scan of a document that was put on the scanner at an angle:

![Tilted scan](/images/examples/rigid-affine/tilted-scan.jpg)

We want to rotate and scale it back so that the document fills a 720×576 image. We measured the document corners on
the scan (by hand, so they are off by up to half a pixel):

| Corner       | On the scan  | Wanted position |
| ------------ | ------------ | --------------- |
| top-left     | `(107, 20)`  | `(0, 0)`        |
| top-right    | `(677, 100)` | `(720, 0)`      |
| bottom-right | `(613, 556)` | `(720, 576)`    |
| bottom-left  | `(43, 476)`  | `(0, 576)`      |

With the `Affine` distortion the measurement errors of 4 points would slightly shear or stretch the document. The
[RigidAffine](/guide/distortions/rigid-affine) distortion only scales, rotates and moves the image, and finds the
best fit for all 4 points:

```ts
import {
  Canvas,
  distortUnwrap,
  makeCanvas,
  VirtualPixelMethod,
} from "@alxcube/lens";

// Load source image
const sourceImage = await Canvas.createFromUrl("tilted-scan.jpg");

// prettier-ignore
const controlPoints = [
  107, 20,   0, 0,
  677, 100,  720, 0,
  613, 556,  720, 576,
  43, 476,   0, 576,
];
const image = await distortUnwrap(sourceImage, "RigidAffine", controlPoints, {
  imageBackgroundColor: "#ff0",
  virtualPixelMethod: VirtualPixelMethod.BACKGROUND,
});

// Display result
const canvas = makeCanvas(image.width, image.height, true);
canvas.getContext("2d").drawImage(image, 0, 0);
document.body.appendChild(canvas);
```

![Straightened scan](/images/examples/rigid-affine/straightened.jpg)

The result is upright and keeps the document's proportions. With `viewport: "bestFit"` you would get the whole
rotated scan instead, with the white scanner background around it.
