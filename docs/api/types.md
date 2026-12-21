# Types

Common Lens types.

## Color

```ts
type Color = readonly [number, number, number, number];
```

A color: an array of 4 channel values, `[red, green, blue, alpha]`.

Each value is in the range \[0; _QuantumRange_]. The quantum range is the maximum channel value. It depends on the
image adapter, and is `255` for the built-in adapters (8 bits per channel). Alpha is `0` for a fully transparent color
and the quantum range for a fully opaque one. Colors are straight, not premultiplied by alpha.

## Point

```ts
type Point = [number, number];
```

A pair of X and Y coordinates.

## ViewportLiteral

```ts
type ViewportLiteral =
  | { x1: number; y1: number; x2: number; y2: number }
  | { width: number; height: number; x?: number; y?: number };
```

Describes an image virtual viewport, e.g. for the `viewport` and `repage` options. It is converted to a
[`Viewport`](/api/viewport) instance.

It has two forms:

- `{x1, y1, x2, y2}`: `x1`, `y1` are the coordinates of the top-left image pixel, and `x2`, `y2` of the bottom-right
  one.
- `{width, height, x?, y?}`: the viewport width and height, and the optional offset of its origin (default `0`).

::: info
Virtual viewport coordinates and image pixel coordinates are not the same. Image pixel coordinates are always
$x \in [0, width - 1], y \in [0, height - 1]$, while virtual viewport coordinates can have any values.

See [Virtual Viewport](/guide/basic-concepts/virtual-viewport)
:::
