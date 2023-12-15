# ImageAdapter interface

- Provides image per-pixel access to underlying image resource.
- Stores image virtual viewport.
- Creates blank images for distorted output images.
- Stores image settings: virtual pixel method, default interpolation method, background color, [quantum range](/api/types/color).

There is built-in `ImageAdapter` for use in browser environment `Canvas`, which underlying image Resource is
`HTMLCanvasElement` or `OffscreenCanvas`.

For use in Node.js with [Jimp](https://www.npmjs.com/package/jimp) there is [Lens-Jimp](https://www.npmjs.com/package/@alxcube/lens-jimp) `ImageAdapter` implementation.

```ts
interface ImageAdapter<ResourceType> {
  readonly width: number;
  readonly height: number;
  getViewport(): Viewport;
  setViewport(viewport: Viewport): void;
  getBackgroundColor(): Color;
  setBackgroundColor(color: Color): void;
  getVirtualPixelMethod(): VirtualPixelMethod;
  setVirtualPixelMethod(method: VirtualPixelMethod): void;
  getInterpolationMethod(): InterpolationMethod;
  setInterpolationMethod(method: InterpolationMethod): void;
  getQuantumRange(): number;
  getPixelColor(x: number, y: number): Color;
  setPixelColor(x: number, y: number, color: Color): void;
  getAverageColor(): Color;
  getBlank(viewport: Viewport): Promise<ImageAdapter<ResourceType>>;
  getInterpolatedPixelColor(
    x: number,
    y: number,
    interpolationMethod?: InterpolationMethod
  ): Color;
  scale(scale: number): Promise<ImageAdapter<ResourceType>>;
  getResource(): Promise<ResourceType>;
  commit(): Promise<ImageAdapter<ResourceType>>;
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
Returned viewport is mutable! Do not modify it, unless you know what you do.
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

Sets image background color. It doesn't change anything on image - this color is used in virtual pixel methods
and in color interpolation.

---

### getVirtualPixelMethod()

- Returns: `VirtualPixelMethod` - [VirtualPixelMethod](/api/virtual-pixel-method) enum value.

Returns image virtual pixel method.

---

### setVirtualPixelMethod()

- Param: `method: VirtualPixelMethod` - enum value.

Sets image virtual pixel method.

---

### getInterpolationMethod()

- Returns: `InterpolationMethod` - [InterpolationMethod](/api/interpolation-method) enum value.

Returns image color interpolation method.

---

### setInterpolationMethod()

- Param: `method: InterpolationMethod` - enum value.

Sets image color interpolation method.

---

### getQuantumRange()

- Returns: `number`

Returns image [quantum range](/api/types#color).

---

### getPixelColor()

- Params: `x: number`, `y: number` - pixel coordinates.
- Returns: `Color`

Returns image pixel [color](/api/types#color), considering virtual pixel behavior.

---

### setPixelColor()

- Params:
  - `x: number`, `y: number` - pixel coordinates
  - `color: Color` - [color](/api/types#color)

Sets image pixel color at given coordinates to given color.

---

### getAverageColor()

- Returns: `Color`

Returns average [color](/api/types#color) of whole image.

---

### getBlank()

- Param: `viewport: Viewport` - [Viewport](/api/viewport) class instance.
- Returns: `Promise<ImageInterface<ResourceType>>`

Returns promise which resolves new instance of ImageInterface with empty underlying image resource, which will
be used as 'canvas' for drawing distorted image pixel by pixel.

---

### getInterpolatedPixelColor()

- Params:
  - `x: number`, `y: number` - pixel coordinates
  - `method?: InterpolationMehod` - [InterpolationMethod](/api/interpolation-method) enum value.
- Returns: `Color` - [color](/api/types#color)

Returns interpolated pixel color by given coordinates. If `method` param omitted, uses image interpolation method.

---

### scale()

- Param: `scale: number` - scale factor.
- Returns: `Promise<ImageInteface<ResourceType>>`

Returns Promise of new image adapter instance with underlying image resource and virtual viewport scaled by given scale
factor.

---

### getResource()

- Returns: `Promise<ResourceType>`

Returns Promise of underlying image resource, which depends on concrete implementation.

::: tip
Built-in browser image adapter `Canvas` will return either `Promise<OffscreenCanvas>` if offscreen canvas was passed to
constructor, or `Promise<HTMLCanvasElement>` if canvas element was passed to constructor.

[Lens-Jimp](https://www.npmjs.com/package/@alxcube/lens-jimp) adapter will return `Promise<Jimp>`.
:::

---

### commit()

- Returns: `Promise<ImageAdapter<ResourceType>>`

This method is called after image distortion is processed, and used to sync changes to image pixel data and underlying
image resource.

## Type Guard

`isImageAdapter()` function checks if given argument is `ImageAdapter` and can be used as type guard:

```ts
import { isImageAdapter, type ImageAdapter } from "@alxcube/lens";

function getResource<T>(mayBeAdapter: ImageAdapter<T> | T): Promise<T> {
  if (isImageAdapter(mayBeAdapter)) {
    return mayBeAdapter.getResource();
  }
  return Promise.resolve(mayBeAdapter);
}
```
