# Canvas class

[ImageAdapter](/api/image-adapter) implementation for `OffscreenCanvas` and `HTMLCanvasElement`, for browsers.

::: info
This page describes only the constructor and static methods. The other methods and properties are described on the
[ImageAdapter](/api/image-adapter) page.
:::

::: tip
You can pass `OffscreenCanvas` and `HTMLCanvasElement` directly to `distort()` and `distortUnwrap()`: they are
wrapped in a `Canvas` adapter internally. The result resource has the same type as the source.
:::

## Constructor

- Param: `canvas: OffscreenCanvas | HTMLCanvasElement`
- Example:

```ts
import { Canvas } from "@alxcube/lens";
const canvas = new OffscreenCanvas(1, 1);
const adapter = new Canvas(canvas);
```

## Static methods

### createFromImage()

- Param: `image: CanvasImageSource & { width: number; height: number }`
- Returns: `Canvas`

Creates a `Canvas` with a new `OffscreenCanvas` and draws the image on it: an `HTMLImageElement`, an `ImageBitmap`,
another canvas, etc.

---

### createFromUrl()

- Param: `url: string`
- Returns: `Promise<Canvas>`

Loads an image from a URL and creates a `Canvas` from it.

---

### createFromBlob()

- Param: `blob: Blob`
- Returns: `Promise<Canvas>`

Decodes an image `Blob` or `File` and creates a `Canvas` from it.
