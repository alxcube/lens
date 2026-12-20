# VirtualPixelMethod enum

Enum of supported [virtual pixel](/guide/basic-concepts/virtual-pixels-and-matte) methods.

```ts
enum VirtualPixelMethod {
  BACKGROUND = 1,
  EDGE = 3,
  MIRROR = 4,
  RANDOM = 5,
  TILE = 6,
  TRANSPARENT = 7,
  BLACK = 9,
  GRAY = 10,
  WHITE = 11,
  HORIZONTAL_TILE = 12,
  VERTICAL_TILE = 13,
  HORIZONTAL_TILE_EDGE = 14,
  VERTICAL_TILE_EDGE = 15,
}
```

Virtual pixels are the pixels outside the image bounds. The virtual pixel method decides their color. The default is
`TRANSPARENT` (ImageMagick's default is `EDGE`). `DITHER` and `CHECKER_TILE` are not supported.

::: tip
See [examples](https://legacy.imagemagick.org/Usage/misc/#virtual-pixel) of each method at ImageMagick docs.
:::

## Method descriptions

### BACKGROUND

The image background color (`imageBackgroundColor`).

---

### EDGE

The color of the closest image edge pixel.

---

### MIRROR

The image is tiled infinitely, and each tile is a mirrored copy of its neighbours.

---

### RANDOM

The color of a random image pixel.

---

### TILE

The image is tiled infinitely in all directions.

---

### TRANSPARENT

Transparent.

---

### BLACK

Opaque black.

---

### GRAY

Opaque mid-gray: half of the quantum range in each color channel (127.5 of 255).

---

### WHITE

Opaque white.

---

### HORIZONTAL_TILE

The image is tiled horizontally only; above and below the tiles is the background color.

---

### VERTICAL_TILE

The image is tiled vertically only; left and right of the tiles is the background color.

---

### HORIZONTAL_TILE_EDGE

The image is tiled horizontally; above and below, the top and bottom rows are repeated, and keep tiling
horizontally: x is taken modulo the image width, y is clamped to the closest row.

---

### VERTICAL_TILE_EDGE

The image is tiled vertically; left and right, the leftmost and rightmost columns are repeated, and keep tiling
vertically: y is taken modulo the image height, x is clamped to the closest column.
