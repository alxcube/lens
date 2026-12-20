# Migrating from v1 to v2

This page lists the changes from Lens 1.x to 2.0. To go on to 2.1, see [Upgrade to v2.1](/guide/upgrade-to-v2.1)
afterwards.

::: warning
Lens 2 doesn't support legacy browsers. See [Browser support](/guide/getting-started#browser-support).
:::

[[toc]]

## Import

If you load the Lens script by URL, change the file name from `lens.js` or `lens.min.js` to `lens.umd.cjs`.

`lens.js` is now an ES module and can be used for native imports.

## `distort()` function changes

### `image` argument type changed

`HTMLImageElement`, `ImageBitmap`, `Blob`, `Promise<ImageAdapter>` and other types are no longer accepted as the
image. Pass an `ImageAdapter`, or a resource that an adapter handles: `HTMLCanvasElement` or `OffscreenCanvas` in
browsers, and from 2.1 raw RGBA data (`ImageData`, `{ width, height, data }`) anywhere. (Lens 2.0 took Jimp images in
Node.js through `@alxcube/lens-jimp`; see [Image adapters](/guide/upgrade-to-v2.1#image-adapters) for 2.1.)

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

The `resampler` option was renamed to `preferredResampler` and takes `"ewa"` or `"point"`. `"ewa"` is still the
default.

```ts
const result = await distort(image, distortion, args, {
  resampler: "point", // [!code --]
  preferredResampler: "point", // [!code ++]
});
```

---

### `imageVirtualPixelMethod` option renamed

Renamed to `virtualPixelMethod`.

```ts
const result = await distort(image, distortion, args, {
  imageVirtualPixelMethod: VirtualPixelMethod.TILE, // [!code --]
  virtualPixelMethod: VirtualPixelMethod.TILE, // [!code ++]
});
```

---

### `imageInterpolationMethod` option renamed

Renamed to `interpolationMethod`.

```ts
const result = await distort(image, distortion, args, {
  imageInterpolationMethod: InterpolationMethod.INTEGER, // [!code --]
  interpolationMethod: InterpolationMethod.INTEGER, // [!code ++]
});
```

---

### `repage` option behaviour changed

In Lens 1.x, a `repage` option set to a `[number, number]` (`Point`) value _added_ the offset to the image viewport
offset. This was wrong: in v2 it _sets_ the viewport offset to the given value.

## `ImageAdapter` changes

### Removed `getVirtualPixelMethod()` method

Removed, with no alternative.

---

### Removed `setVirtualPixelMethod()` method

Removed. Use the `virtualPixelMethod` option instead:

```ts
import { distort, VirtualPixelMethod } from "@alxcube/lens";

/* ... */

const result = distort(image, distortion, args, {
  virtualPixelMethod: VirtualPixelMethod.TILE,
});
```

---

### Removed `getInterpolationMethod()` method

Removed, with no alternative.

---

### Removed `setInterpolationMethod()` method

Removed. Use the `interpolationMethod` option instead:

```ts
import { distort, InterpolationMethod } from "@alxcube/lens";

/* ... */

const result = distort(image, distortion, args, {
  interpolationMethod: InterpolationMethod.INTEGER,
});
```

---

### Removed `getInterpolatedPixelColor()` method

Color interpolation was reworked and decoupled from `ImageAdapter`.

---

### `getResource()` is now synchronous

Replace async calls with sync ones:

```ts
const resource = await adapter.getResource(); // [!code --]
const resource = adapter.getResource(); // [!code ++]
```

```ts
adapter.getResource().then(handleResource); // [!code --]
handleResource(adapter.getResource()); // [!code ++]
```

---

### `scale()` is now synchronous

If you used this method, call it synchronously.

---

### `getBlank()` is now synchronous

If you used this method (which is unlikely), call it synchronously.

---

### `commit()` is now synchronous

It now returns `void`. You are unlikely to have used it.

## `Canvas` class changes

All changes to the `ImageAdapter` interface apply to the `Canvas` class in particular.

All public methods not in the `ImageAdapter` interface were removed.

Some alternatives:

### Removed `getCanvasElement()` method

```ts
import { toHTMLCanvasElement } from "@alxcube/lens"; // [!code ++]
/* ... */
document.body.appendChild(await adapter.getCanvasElement()); // [!code --]
document.body.appendChild(toHTMLCanvasElement(adapter.getResource())); // [!code ++]
```

---

### Removed `getOffscreenCanvas()` method

A tiny helper makes sure you have an `OffscreenCanvas`:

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

Use it with `getResource()`:

```ts
const offscreen = await adapter.getOffscreenCanvas(); // [!code --]
const offscreen = toOffscreen(adapter.getResource()); // [!code ++]
```

---

### Removed `getImageElement()` method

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

Use the `toOffscreen()` helper from the [example above](#removed-getoffscreencanvas-method):

```ts
const blob = await adapter.getBlob(); // [!code --]
const blob = await toOffscreen(adapter.getResource()).convertToBlob(); // [!code ++]
```
