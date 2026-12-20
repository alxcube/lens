# Utility functions

## toHTMLCanvasElement()

```ts
declare function toHTMLCanvasElement(
  canvas: OffscreenCanvas | HTMLCanvasElement
): HTMLCanvasElement;
```

- Param: `canvas: OffscreenCanvas | HTMLCanvasElement`
- Returns: `HTMLCanvasElement`

Given an `OffscreenCanvas`, creates an `HTMLCanvasElement`, draws the offscreen canvas on it and returns it. Given an
`HTMLCanvasElement`, returns it unchanged.

Use it to insert a distortion result into the DOM when it may be either kind of canvas.

Example:

```ts
import { distortUnwrap, toHTMLCanvasElement } from "@alxcube/lens";

const insertInBody = (canvas: OffscreenCanvas | HTMLCanvasElement) =>
  document.body.appendChild(toHTMLCanvasElement(canvas));

const offscreenCanvas = new OffscreenCanvas(100, 100);
const elementCanvas = document.createElement("canvas");

// ... draw on Canvas

// distort
const results = await Promise.all(
  [offscreenCanvas, elementCanvas].map((canvas) =>
    distortUnwrap(canvas, "Arc", [180])
  )
);

results.forEach(insertInBody);
```

## preloadHtmlImage()

```ts
declare function preloadHtmlImage(
  src: string,
  image?: HTMLImageElement
): Promise<HTMLImageElement>;
```

- Params:
  - `src: string`
  - `image?: HTMLImageElement`
- Returns: `Promise<HTMLImageElement>`

Loads an image and resolves with the `HTMLImageElement` once it is completely loaded. If `image` is given, it is
used for loading and returned; otherwise a new `HTMLImageElement` is created. Rejects with an `Error` if the image
fails to load.

## makeCanvas()

```ts
declare function makeCanvas(width: number, height: number): OffscreenCanvas;
declare function makeCanvas(
  width: number,
  height: number,
  onscreen: false
): OffscreenCanvas;
declare function makeCanvas(
  width: number,
  height: number,
  onscreen: true
): HTMLCanvasElement;
```

- Params:
  - `width: number`,
  - `height: number`,
  - `onscreen?: boolean`
- Returns: `OffscreenCanvas | HTMLCanvasElement`

Returns a canvas of the given size: an `OffscreenCanvas`, or an `HTMLCanvasElement` if `onscreen` is `true`.
