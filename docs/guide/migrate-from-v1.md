# Migration from v1 guide

::: warning
Legacy browser support has been stopped in v2.
See [supported browsers list](https://vitejs.dev/guide/build#browser-compatibility) at Vite docs.
:::

[[toc]]

## Import

If you have loaded Lens script by url, change file name from `lens.js` or `lens.min.js` to `lens.umd.cjs`.

`lens.js` is now ES module and can be used for native imports.

## `distort()` function changes

### `image` argument type changed

`HTMLImageElement`, `ImageBitmap`, `Blob`, `Promise<ImageAdapter>` and other types are not supported as input arguments.
Only `ImageAdapter` implementations or underlying resource types (`HTMLCanvasElement`, `OffscreenCanvas` in browser,
`Jimp` in Node.js) are supported.

```ts
let adapterPromise: Promise<ImageAdapter>;
// ...
const result = await distort(
  adapterPromise, // [!code --]
  await adapterPromise, // [!code ++]
  distortion,
  args
);
```

```ts
import { Canvas } from "@alxcube/lens";
let imageBlob: Blob;
// ...
const result = await distort(
  imageBlob, // [!code --]
  await Canvas.createFromBlob(imageBlob), // [!code ++]
  distortion,
  args
);
```

```ts
import { Canvas } from "@alxcube/lens";
let image: HTMLImageElement;
// ...
const result = await distort(
  image, // [!code --]
  Canvas.createFromImage(image), // [!code ++]
  distortion,
  args
);
```

---

### `resampler` option changed

`resampler` option was renamed to `preferredResampler` and only supports `"ewa" | "point"` type. `"ewa"` is still used
as default value.

```ts
const result = await distort(image, distortion, args, {
  resampler: "point", // [!code --]
  preferredResampler: "point", // [!code ++]
});
```

---

### `imageVirtualPixelMethod` option renamed

Renamed to `virtualPixelMethod`

```ts
const result = await distort(image, distortion, args, {
  imageVirtualPixelMethod: VirtualPixelMethod.TILE, // [!code --]
  virtualPixelMethod: VirtualPixelMethod.TILE, // [!code ++]
});
```

---

### `imageInterpolationMethod` option renamed

Renamed to `interpolationMethod`

```ts
const result = await distort(image, distortion, args, {
  imageInterpolationMethod: InterpolationMethod.INTEGER, // [!code --]
  interpolationMethod: InterpolationMethod.INTEGER, // [!code ++]
});
```

---

### `repage` option behavior changed

In Lens v1.x when `repage` option was set to `[number, number]` (`Point`) value, it was ADDING given offset to image
virtual viewport offset. This was incorrect behavior. In v2, given offset SETS image virtual viewport offset to
given value.

## `ImageAdapter` changes

### Removed `getVirtualPixelMethod()` method

Method was removed and has no alternatives.

---

### Removed `setVirtualPixelMethod()` method

Method was removed. `virtualPixelMethod` option can be used instead:

```ts
import { distort, VirtualPixelMethod } from "@alxcube/lens";

/* ... */

const result = distort(image, distortion, args, {
  virtualPixelMethod: VirtualPixelMethod.TILE,
});
```

---

### Removed `getInterpolationMethod()` method

Method was removed and has no alternatives.

---

### Removed `setInterpolationMethod()` method

Method was removed. `interpolationMethod` option can be used instead:

```ts
import { distort, InterpolationMethod } from "@alxcube/lens";

/* ... */

const result = distort(image, distortion, args, {
  interpolationMethod: InterpolationMethod.INTEGER,
});
```

---

### Removed `getInterpolatedPixelColor()` method.

Color interpolation was reworked and decoupled from `ImageAdapter`.

---

### `getResource()` method is made synchronous

Replace async usages to sync:

```ts
const resource = await adapter.getResource(); // [!code --]
const resource = adapter.getResource(); // [!code ++]
```

```ts
adapter.getResource().then(handleResource); // [!code --]
handleResource(adapter.getResource()); // [!code ++]
```

---

### `scale()` method is made synchronous

If you have used this method, replace async usage to sync usage.

---

### `getBlank()` method is made synchronous

If you have used this method (which is unlikely), replace async usage to sync usage.

---

### `commit()` method is made synchronous

Method is made synchronous and now returns `void`. It is very unlikely that you have used this method, but worth noting.

## `Canvas` class changes

All changes to the `ImageAdapter` interface apply to the `Canvas` class in particular.

All public methods, not related to `ImageAdapter` interface was removed.

The following are some alternatives:

### Removed `getCanvasElement()` method

```ts
import { toHTMLCanvasElement } from "@alxcube/lens"; // [!code ++]
/* ... */
document.body.appendChild(await adapter.getCanvasElement()); // [!code --]
document.body.appendChild(toHTMLCanvasElement(adapter.getResource())); // [!code ++]
```

---

### Removed `getOffscreenCanvas()` method

You may write tiny helper function to be sure you have `OffscreenCanvas`:

```ts
function toOffscreen(
  canvas: HTMLCanvasElement | OffscreenCanvas
): OffscreenCanvas {
  if (canvas instanceof OffscreenCanvas) {
    return canvas;
  }
  const offscreen = new OffscreenCanvas(canvas.width, canvas.height);
  offscreen.getContext("2d").drawImage(canvas, 0, 0);
  return offscreen;
}
```

...and use it with `getResource()` method:

```ts
const offscreen = await adapter.getOffscreenCanvas(); // [!code --]
const offscreen = toOffscreen(adapter.getResource()); // [!code ++]
```

---

### Removed `getImageElement` method

<!-- prettier-ignore-start -->
```ts
import { preloadHtmlImage, toHTMLCanvasElement } from "@alxcube.lens"; // [!code ++]

const image = await adapter.getImageElement(); // [!code --]
const image = await preloadHtmlImage( // [!code ++]
  toHTMLCanvasElement(adapter.getResource()).toDataUrl() // [!code ++]
); // [!code ++]
```
<!-- prettier-ignore-end -->

---

### Removed `getBlob()` method

You can use `toOffscreen()` function from above [example](#removed-getoffscreencanvas-method):

```ts
const blob = await adapter.getBlob(); // [!code --]
const blob = await toOffscreen(adapter.getResource()).convertToBlob(); // [!code ++]
```
