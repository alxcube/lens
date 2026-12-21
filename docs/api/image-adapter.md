# ImageAdapter interface

An `ImageAdapter` wraps an image resource for Lens. It:

- reads and writes the pixels of the underlying image resource;
- holds the image's virtual [viewport](/api/viewport);
- creates blank images for the distortion output;
- holds image settings: background color, [quantum range](/api/types#color).

Built-in `ImageAdapter` implementations:

- [Canvas](/api/canvas) for browsers. Its underlying image resource is `HTMLCanvasElement` or `OffscreenCanvas`.
- [ImageDataAdapter](/api/image-data-adapter) for raw RGBA image data (`ImageData`, sharp raw output, pngjs,
  Jimp bitmap and anything else shaped `{ width, height, data }`). Works in Node.js, browsers and Web Workers with no
  extra packages.

[Jimp](https://www.npmjs.com/package/jimp) images are passed as their `bitmap` to `ImageDataAdapter`. The
[Lens-Jimp](https://www.npmjs.com/package/@alxcube/lens-jimp) adapter supports Lens 2.0.x only.

```ts
interface ImageAdapter<ResourceType> {
  readonly width: number;
  readonly height: number;
  getViewport(): Viewport;
  setViewport(viewport: Viewport): void;
  getBackgroundColor(): Color;
  setBackgroundColor(color: Color): void;
  getQuantumRange(): number;
  getPixelColor(x: number, y: number): Color;
  setPixelColor(x: number, y: number, color: Color): void;
  getAverageColor(): Color;
  getBlank(viewport: Viewport): ImageAdapter<ResourceType>;
  scale(scale: number): ImageAdapter<ResourceType>;
  getResource(): ResourceType;
  commit(): void;
}
```

## Properties

### width

- Type: `number`

Read-only image width.

---

### height

- Type: `number`

Read-only image height.

## Methods

### getViewport()

- Returns: `Viewport`

Returns image virtual [viewport](/api/viewport).

::: warning
The returned viewport is the adapter's own, mutable object. Change it only on purpose, e.g. to set a source offset.
:::

---

### setViewport()

- Param: `viewport: Viewport` - [Viewport](/api/viewport) instance

Sets image virtual viewport to given Viewport instance.

---

### getBackgroundColor()

- Returns: `Color`

Returns image background [color](/api/types#color).

---

### setBackgroundColor()

- Param: `color: Color` - [color](/api/types#color)

Sets the image background color. It doesn't change the image: the color is used by the `BACKGROUND` virtual pixel
and interpolation methods.

---

### getQuantumRange()

- Returns: `number`

Returns image [quantum range](/api/types#color).

---

### getPixelColor()

- Params: `x: number`, `y: number` - pixel coordinates.
- Returns: `Color`

Returns image pixel [color](/api/types#color) at given image coordinates.

---

### setPixelColor()

- Params:
  - `x: number`, `y: number` - pixel coordinates
  - `color: Color` - [color](/api/types#color)

Sets image pixel color at given coordinates to given color.

---

### getAverageColor()

- Returns: `Color`

Returns the average [color](/api/types#color) of the whole image.

---

### getBlank()

- Param: `viewport: Viewport` - [Viewport](/api/viewport) class instance.
- Returns: `ImageAdapter<ResourceType>`

Returns a new adapter with a blank (transparent) image resource of the viewport's size, and that viewport. Lens draws
the distorted image into it pixel by pixel.

---

### scale()

- Param: `scale: number` - scale factor.
- Returns: `ImageAdapter<ResourceType>`

Returns a new adapter with the image resource and the virtual viewport scaled by the given factor. Used to scale down
the result of [supersampling](/api/distortion-api#outputscaling).

---

### getResource()

- Returns: `ResourceType`

Returns the underlying image resource. Its type depends on the adapter.

::: tip
The built-in `Canvas` adapter returns an `OffscreenCanvas` if it was created with one, and an `HTMLCanvasElement` if
it was created with a canvas element.
:::

---

### commit()

- Returns: `void`

Writes pending pixel changes to the underlying image resource. Lens calls it after the distortion is processed.

## Type Guard

`isImageAdapter()` checks if a value is an `ImageAdapter`, and can be used as a type guard:

```ts
import { isImageAdapter, type ImageAdapter } from "@alxcube/lens";

function getResource<T>(mayBeAdapter: ImageAdapter<T> | T): T {
  if (isImageAdapter(mayBeAdapter)) {
    return mayBeAdapter.getResource();
  }
  return mayBeAdapter;
}
```

## BulkRgbaAccessor capability

```ts
interface BulkRgbaAccessor {
  readonly width: number;
  readonly height: number;
  readRgba(): Uint8Array | Uint8ClampedArray;
  writeRgba(rgba: Uint8Array | Uint8ClampedArray): void;
}

function isBulkRgbaAccessor(obj: unknown): obj is BulkRgbaAccessor;
```

Optional: an adapter that implements it lets backends that move whole images (the
[GPU backend](/api/distortion-api#backend-1)) read and write all pixels at once, as straight 8-bit RGBA bytes, row by
row. `readRgba()` may return the adapter's own storage: read it, don't modify it. `writeRgba()` takes exactly
`width * height * 4` bytes (otherwise `RangeError`); `commit()` is still called afterwards. `ImageDataAdapter` and
`Canvas` implement it; other adapters are read and written pixel by pixel.
