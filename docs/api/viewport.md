# Viewport class

Holds an image's [virtual viewport](/guide/basic-concepts/virtual-viewport), with helper methods.

```ts
declare class Viewport {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  constructor(x1: number, y1: number, x2: number, y2: number);
  static fromLiteral(obj: ViewportLiteral): Viewport;
  getWidth(): number;
  getHeight(): number;
  getArea(): number;
  expand(x: number, y: number): this;
  clone(): Viewport;
  fixBounds(): this;
  scale(scale: number): this;
  reset(): this;
  offset(x: number, y: number): this;
}
```

## Constructor

- Params: `x1: number`, `y1: number`, `x2: number`, `y2: number` - coordinates of top-left and bottom-right image
  corners in virtual coordinate space.

## Properties

### x1

- Type: `number`

X coordinate of top-left image pixel in virtual coordinate space.

---

### y1

- Type: `number`

Y coordinate of top-left image pixel in virtual coordinate space.

---

### x2

- Type: `number`

X coordinate of bottom-right image pixel in virtual coordinate space.

---

### y2

- Type: `number`

Y coordinate of bottom-right image pixel in virtual coordinate space.

## Static methods

### fromLiteral()

- Params: `viewportLiteral: ViewportLiteral` - [viewport literal](/api/types#viewportliteral) object.
- Returns: `Viewport` instance.

Creates a viewport from a viewport literal.

## Methods

### getWidth()

- Returns: `number`

Returns viewport width.

---

### getHeight()

- Returns: `number`

Returns viewport height.

---

### getArea()

- Returns: `number`

Returns viewport area.

---

### expand()

- Params: `x: number`, `y: number` point coordinates.
- Returns: `this`

Expands viewport to contain given point coordinates.

---

### clone()

- Returns: `Viewport` instance

Returns new viewport with same bounds.

---

### fixBounds()

- Returns: `this`

Rounds the bounds outwards to whole pixels after a best-fit viewport calculation, as ImageMagick does:
`x1 = floor(x1 - 0.5)`, `x2 = ceil(x2 - 0.5)`, and the same for `y`.

---

### scale()

- Params: `scale: number` - scale factor
- Returns: `this`

Scales the viewport offset and size by the given factor.

---

### reset()

- Returns: `this`

Moves the viewport to `(0, 0)`, keeping its size.

---

### offset()

- Params: `x: number`, `y: number`
- Returns: `this`

Adds the given offset to the viewport offset.
