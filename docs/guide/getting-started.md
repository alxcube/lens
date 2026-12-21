# Getting Started

[[toc]]

## Installation

Install from npm:

```shell
npm i @alxcube/lens
```

Lens has no dependencies. In browsers it distorts canvases; in Node.js (and everywhere else) it distorts raw RGBA
image data with the built-in [ImageDataAdapter](/api/image-data-adapter). To read and write image files in Node.js,
use any library that gives you raw RGBA pixels, for example [sharp](https://www.npmjs.com/package/sharp) or
[pngjs](https://www.npmjs.com/package/pngjs).

[Jimp](https://www.npmjs.com/package/jimp) works too: pass its `bitmap` (see the example below). The
[Lens-Jimp](https://www.npmjs.com/package/@alxcube/lens-jimp) adapter is for Lens 2.0.x only and isn't needed with
Lens 2.1 and later.

## Browser support

Lens supports these browsers:

| Browser                | Minimum version |
| ---------------------- | --------------- |
| Chrome                 | 87              |
| Edge                   | 88              |
| Firefox                | 78              |
| Safari (macOS and iOS) | 14              |

Both the ES module and the UMD bundle need these versions. For older browsers, transpile Lens together with your own
code, e.g. with `@vitejs/plugin-legacy` or Babel.

## Import

### Browser

Lens is distributed as an ES module (`dist/lens.js`) and as a UMD bundle (`dist/lens.umd.cjs`).

With a bundler, import from `@alxcube/lens`:

```ts
import { distort } from "@alxcube/lens";
```

Without a bundler, import from the ES module file:

```js
import { distort } from "path/to/lens.js";
```

Or load the UMD bundle, which defines the global `lens`:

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
      lens.Canvas.createFromUrl("path/to/image.png")
        .then((image) => lens.distortUnwrap(image, "Arc", [90]))
        .then((canvas) =>
          document.body.appendChild(lens.toHTMLCanvasElement(canvas))
        );
    </script>
  </body>
</html>
```

### Node.js

In Node.js, Lens can be imported as an ES module or as a CommonJS module:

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

A basic example: curve an image with the [Arc](/guide/distortions/arc) distortion.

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
import { Jimp } from "jimp";
import { distortUnwrap } from "@alxcube/lens";

// load image file
const image = await Jimp.read("path/to/image.png");

// Jimp bitmap has { width, height, data } shape
const result = await distortUnwrap(image.bitmap, "Arc", [180]);

// save result
const output = Jimp.fromBitmap({
  width: result.width,
  height: result.height,
  data: Buffer.from(result.data),
});
await output.write("path/to/result.png");
```

:::

### Passing image resources directly to distort()

The browser example above creates an image adapter with `Canvas.createFromUrl()`. You can also pass image resources
directly to `distort()`: they are wrapped in the matching [image adapter](/api/image-adapter).

In browsers, pass an `HTMLCanvasElement` or an `OffscreenCanvas`.

::: info
The result resource has the same type as the source: for an `HTMLCanvasElement` source, `getResource()` of the result
returns an `HTMLCanvasElement`, and for an `OffscreenCanvas`, an `OffscreenCanvas`.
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
`ImageData`) can be passed directly in any environment: it is wrapped in an [ImageDataAdapter](/api/image-data-adapter).
The result resource is `ImageData` for `ImageData` input, and a plain `{ width, height, data }` object otherwise.

A Jimp image is passed the same way, as its `bitmap` (`distort(image.bitmap, ...)`). The
[Lens-Jimp](https://www.npmjs.com/package/@alxcube/lens-jimp) adapter, which let Lens 2.0 take Jimp objects directly,
supports Lens 2.0.x only.

### Distortion result

`distort()` resolves with a [DistortionResult](/api/distortion-api#distortionresult-interface), a plain object with
these fields:

- `image`: an [ImageAdapter](/api/image-adapter) with the distorted image.
- `distortion`: the [ReversePixelMapper](/api/reverse-pixel-mapper) used for the distortion. Use it to inspect the
  computed coefficients, or pass it to `distort()` instead of the distortion name and arguments to distort another
  image the same way.
- `startTimestamp`, `endTimestamp`: when the distortion processing started and ended.
- `duration`: the processing time in milliseconds.
- `weightLookupTable`: the filter weights, only with EWA resampling. You will rarely need it.
- `backend`, `fallbackReason`: whether the distortion ran on the CPU or the GPU, and why a distortion that asked for
  the GPU ran on CPU (see below).

The `ImageAdapter` holds the image's [virtual viewport](/guide/basic-concepts/virtual-viewport), which you need to
compose several distorted images correctly. If you don't need it, use `distortUnwrap()`: it takes the same arguments
and resolves with the image resource itself:

```ts
import { distortUnwrap } from "@alxcube/lens";

const image = new OffscreenCanvas(100, 100);

// ... draw something on the canvas

// distort the image and get the distorted canvas
const resultOffscreenCanvas = await distortUnwrap(image, "Arc", [180]);

// the same as:
// const { image: resultImage } = await distort(image, "Arc", [180]);
// const resultOffscreenCanvas = resultImage.getResource();
```

### Running on the GPU

Lens can also run distortions on the GPU with WebGPU, in the browser and in Node.js: many times faster for large
images and EWA resampling. Register the GPU backend from the `@alxcube/lens/gpu` subpath once, and ask for it per
distortion:

```ts
import { distort } from "@alxcube/lens";
import { registerGpuBackend } from "@alxcube/lens/gpu";

registerGpuBackend();
const result = await distort(image, "Arc", [120], { backend: "auto" });
result.backend; // "gpu", or "cpu" with result.fallbackReason
```

`"auto"` uses the GPU only for outputs large enough to pay off; whatever the GPU can't do runs on CPU. In Node.js,
pass a `GPU` object of the [`webgpu`](https://www.npmjs.com/package/webgpu) package in the `gpu` option. See the
[GPU backend guide](/guide/gpu).
