# ImageDataAdapter class

Implementation of [ImageAdapter](/api/image-adapter) interface for raw RGBA image data. It has no dependencies and
works everywhere: Node.js, browsers and Web Workers. This is the built-in way to use Lens in Node.js.

::: info
This page describes only the resource type, constructor and static methods.
Other public methods and props description can be found on [ImageAdapter](/api/image-adapter) page.
:::

::: tip
You can pass image data directly to `distort()` and `distortUnwrap()` functions -- it will be wrapped in
`ImageDataAdapter` internally.
:::

## ImageDataLike

```ts
interface ImageDataLike {
  readonly width: number;
  readonly height: number;
  readonly data: Uint8ClampedArray | Uint8Array;
}
```

Straight (not premultiplied) 8-bit RGBA, 4 bytes per pixel, row by row; `data.length` must be
`width * height * 4`. Many objects already have this shape:

- browser `ImageData`;
- `{ width, height, data }` built from [sharp](https://www.npmjs.com/package/sharp)
  `.ensureAlpha().raw().toBuffer({ resolveWithObject: true })` output;
- [pngjs](https://www.npmjs.com/package/pngjs) `PNG` objects;
- [Jimp](https://www.npmjs.com/package/jimp) `image.bitmap`.

Node.js `Buffer` works as `data`, since it is a `Uint8Array`.

Use `isImageDataLike(obj)` to check if an object fits. Only such objects are matched by the adapter factory, so it
never takes canvases, HTML images or resources of other adapters.

### Result images

Distortion results (and other images the adapter creates) are:

- `ImageData` if the source is `ImageData`;
- otherwise a plain `{ width, height, data }` object, with `Uint8ClampedArray` data if the source data is
  `Uint8ClampedArray`, and `Uint8Array` otherwise (a `Buffer` source gives a plain `Uint8Array`).

Pixels are read and written directly in `data`, with no premultiplied alpha round trip (unlike canvas). Written
values are clamped to 0..255 and rounded the way `Uint8ClampedArray` does it.

`scale()` (used by [supersampling](/api/distortion-api)) does an alpha-weighted area average. When it scales down by
an integer factor it averages whole N×N blocks, like ImageMagick `-scale`.

## Constructor

- Param: `imageData: ImageDataLike`
- Throws: `TypeError` if `imageData` isn't `ImageDataLike`.
- Example:

```ts
import { ImageDataAdapter } from "@alxcube/lens";
const adapter = new ImageDataAdapter({
  width: 100,
  height: 100,
  data: new Uint8ClampedArray(100 * 100 * 4),
});
```

## Static methods

### createBlank()

- Param: `width: number`
- Param: `height: number`
- Returns: `ImageDataAdapter`

Creates adapter with a transparent image of given size (plain object with `Uint8ClampedArray` data).
