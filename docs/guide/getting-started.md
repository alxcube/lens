# Getting Started

[[toc]]

## Installation

Install from npm:

```shell
npm i @alxcube/lens
```

Lens has no dependencies and needs no extra packages in Node.js: it distorts raw RGBA image data with the built-in
[ImageDataAdapter](/api/image-data-adapter). To read and write image files, use any library that gives you raw
RGBA pixels, for example [sharp](https://www.npmjs.com/package/sharp) or [pngjs](https://www.npmjs.com/package/pngjs).

If you work with [Jimp](https://www.npmjs.com/package/jimp) objects, the optional
[Lens-Jimp](https://www.npmjs.com/package/@alxcube/lens-jimp) adapter lets you pass them directly:

```shell
npm i jimp @alxcube/lens-jimp
```

## Browser support

Lens supports these browsers:

| Browser | Minimum version |
| --- | --- |
| Chrome | 87 |
| Edge | 88 |
| Firefox | 78 |
| Safari (macOS and iOS) | 14 |

Both the ES module and the UMD build need these versions. For older browsers, transpile Lens together with your own
code, e.g. with `@vitejs/plugin-legacy` or Babel.

## Import

### Browser

Lens is distributed in ES module format and in UMD format.

If you are using bundler, you can import library components from `@alxcube/lens`:

```ts
import { distort } from "@alxcube/lens";
```

If not using bundlers, you can import directly from Lens ES module:

```js
import { distort } from "path/to/lens.js";
```

Or you can load UMD version, so lens will be available in global namespace as 'lens':

```html {7}
<!DOCTYPE html>
<html lang="en">
  <head>
    <title>Document</title>
  </head>
  <body>
    <script type="text/javascript" src="path/to/lens.umd.cjs"></script>
    <script>
      console.log(lens.VERSION);
      const image = lens.Canvas.createFromUrl("path/to/image.png").then(
        (image) => lens.distort(image, "Arc", [90])
      );
      // ...
    </script>
  </body>
</html>
```

### Node.js

Lens can be imported in Node as ES module and as CommonJS module:

::: code-group

```js [ES module]
import { distort } from "@alxcube/lens";
```

```js [CommonJS module]
const { distort } = require("@alxcube/lens");
```

:::

## Usage

### Hello World

Here is basic example of how you can use lens to distort image using Arc distortion:

::: code-group

```ts [Browser]
import { Canvas, distort, toHTMLCanvasElement } from "@alxcube/lens";

// create image adapter for source image
const image = await Canvas.createFromUrl("path/to/source-image.png");

// distort image
const distortionResult = await distort(image, "Arc", [180]);

// get underlying OffscreenCanvas
const canvas = distortionResult.image.getResource();

// convert OffscreenCanvas to HTMLCanvasElement to be able to insert it in DOM
const canvasElement = toHTMLCanvasElement(canvas);

// display result
document.body.appendChild(canvasElement);
```

```js [Node (sharp)]
import sharp from "sharp";
import { distortUnwrap } from "@alxcube/lens";

// decode source image to raw RGBA pixels
const { data, info } = await sharp("path/to/image.png")
  .ensureAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true });

// distort image; result is { width, height, data } with RGBA pixels
const result = await distortUnwrap(
  { width: info.width, height: info.height, data },
  "Arc",
  [180]
);

// save result
await sharp(result.data, {
  raw: { width: result.width, height: result.height, channels: 4 },
})
  .png()
  .toFile("path/to/result.png");
```

```js [Node (pngjs)]
import { readFileSync, writeFileSync } from "node:fs";
import { PNG } from "pngjs";
import { distortUnwrap } from "@alxcube/lens";

// pngjs PNG objects already have { width, height, data } shape
const png = PNG.sync.read(readFileSync("path/to/image.png"));

// distort image
const result = await distortUnwrap(png, "Arc", [180]);

// save result
const output = new PNG({ width: result.width, height: result.height });
output.data.set(result.data);
writeFileSync("path/to/result.png", PNG.sync.write(output));
```

```js [Node (Jimp)]
import { Adapter } from "@alxcube/lens-jimp";
import { distort } from "@alxcube/lens";

// create image adapter for source image
const image = await Adapter.createFromFile("path/to/image.png");

// distort image
const distortionResult = await distort(image, "Arc", [180]);

// get underlying Jimp instance
const jimpImage = distortionResult.image.getResource();

// save result
jimpImage.write("path/to/result.png");
```

:::

### Passing image resources directly to distort()

In previous example we used adapter static methods for image adapter creation. But you can pass image resources directly
to `distort()` function. Internally they will be wrapped in corresponding adapter interface.

In browser, you can pass instance of `HTMLCanvasElement` or `OffscreenCanvas` to `distort()`.

::: info
Underlying resource type of result image matches that of source image. That means, if you pass `HTMLCanvasElement`
to `distort()`, result image `getResource()` method will also return instance of `HTMLCanvasElement`.
And if you pass `OffscreenCanvas`, result resource will be `OffscreenCanvas` too.
:::

```ts
import { distort, preloadHtmlImage } from "@alxcube/lens";

// load image by url
const image: HTMLImageElement = await preloadHtmlImage("path/to/image.png");

// draw image on canvas
const canvas: HTMLCanvasElement = document.createElement("canvas");
canvas.width = image.width;
canvas.height = image.height;
canvas.getContext("2d").drawImage(image, 0, 0);

// distort image
const result = await distort(canvas, "Arc", [180]);
```

---

Raw RGBA image data (`{ width, height, data }` with `Uint8ClampedArray` or `Uint8Array` data, including browser
`ImageData`) can be passed directly in any environment: it is wrapped in [ImageDataAdapter](/api/image-data-adapter).
The result resource is `ImageData` for `ImageData` input, and a plain `{ width, height, data }` object otherwise.

To pass Jimp objects directly in Node, import the optional `@alxcube/lens-jimp` for side effect. It will register
Jimp adapter factory in Lens `ImageAdapter` factories pool, and then you will be able to pass Jimp instances to
`distort()` function. This only need to be done once, so you can put this import somewhere in your app initialization
module.

```js
import "@alxcube/lens-jimp"; // import for side effect
import jimp from "jimp";
import { distort } from "@alxcube/lens";

// load image file
const image = await Jimp.read("path/to/image.png");

// distort image
const result = await distort(image, "Arc", [180]);
```

### Distortion Result

The `distort()` function returns `DistortionResult` interface, which is plain object with following fields:

- `image` - `ImageAdapter` interface object with distorted image.
- `distortion` - `ReversePixelMapper` interface instance, which was used for distortion. You can use it for
  inspecting specific distortion coefficients, calculated internally, or for reusing for similar distortion of other
  image, since `distort()` also accepts `ReversePixelMapper` instance instead _distortion name_ and _distortion arguments_.
- `startTimestamp` - timestamp of distortion processing start.
- `endTimestamp` - timestamp of distortion processing end.
- `duration` - duration of distortion process in milliseconds.
- `weightLookupTable` - this property is added only if EWA resampling was used, and contains color weight values,
  calculated by resample filter. It is unlikely that you ever need this property.

`ImageAdapter` in distortion result holds image virtual viewport which is required for correct composition of
multiple distorted images, or may be used for further image distortions. If all this stuff is redundant for your
use case, you can replace `distort()` function to `distortUnwrap()`, which accepts same arguments, but returns
unwrapped underlying image resource:

```ts
import { distortUnwrap } from "@alxcube/lens";

const image = new OffscreenCanvas(100, 100);

// ... draw something on canvas

// distort image and get distorted image canvas
const resultOffscreenCanvas = await distortUnwrap(image, "Arc", [180]);

// this is equal to:
// const { image: resultImage } = await distort(image, "Arc", [180]);
// const resultOffscreenCanvas = await resultImage.getResource();
```
