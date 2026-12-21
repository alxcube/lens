# InterpolationMethod enum

Color interpolation methods. The default is `BILINEAR`, as in ImageMagick. Interpolation picks the color at a fractional source position: with the
`"point"` resampler for every output pixel, and with EWA resampling where the filter finds no usable weights.

All methods match ImageMagick's `-interpolate` setting (`InterpolatePixelInfo()` in `MagickCore/pixel.c`). As in
ImageMagick, methods that mix several pixels (except the `AVERAGE` ones) weight color channels by alpha, so the color
of transparent pixels doesn't bleed into the result. Pixel centres are at integer coordinates.

```ts
enum InterpolationMethod {
  AVERAGE = 1,
  AVERAGE_9 = 2,
  AVERAGE_16 = 3,
  BACKGROUND = 4,
  BILINEAR = 5,
  BLEND = 6,
  CATROM = 7,
  INTEGER = 8,
  MESH = 9,
  NEAREST = 10,
  SPLINE = 11,
}
```

## Method descriptions

### AVERAGE

The average color of the 4 closest pixels. ImageMagick: `-interpolate Average`.

---

### AVERAGE_9

The average color of the 9 closest pixels. ImageMagick: `-interpolate Average9`.

---

### AVERAGE_16

The average color of the 16 closest pixels. ImageMagick: `-interpolate Average16`.

---

### BACKGROUND

Returns the image background color. Useful for debugging. ImageMagick: `-interpolate Background`.

---

### BILINEAR

Bilinear (triangular filter) interpolation of the 2x2 neighbourhood. Color channels are weighted by alpha, so
transparent pixels don't bleed their color into the result. ImageMagick: `-interpolate Bilinear`, its default.

---

### BLEND

Blend of the nearest 1, 2 or 4 pixels of the 2x2 neighbourhood. Along each axis, a fraction up to 0.25 takes the
first pixel, 0.75 and above takes the second one, and anything in between averages both. Gives a slightly smoothed
pixelated look. ImageMagick: `-interpolate Blend`.

---

### CATROM

Catmull-Rom (Keys cubic) interpolation of the 4x4 neighbourhood. Sharper than bilinear and passes through the pixel
values, but can overshoot near hard edges (results are clamped). ImageMagick: `-interpolate Catrom`.

---

### INTEGER

The color of a single pixel (no interpolation): the pixel at `floor(x), floor(y)`. ImageMagick: `-interpolate Integer`.

---

### MESH

Triangular mesh interpolation of the 2x2 neighbourhood. The square is split into two triangles along the diagonal
whose corners have the closer luma, and the color is interpolated linearly inside the triangle holding the point.
ImageMagick: `-interpolate Mesh`.

---

### NEAREST

Nearest neighbour: returns the color of the pixel whose centre is closest, `floor(x + 0.5), floor(y + 0.5)`. Unlike
`INTEGER`, it rounds the coordinates instead of flooring them. ImageMagick: `-interpolate Nearest`.

---

### SPLINE

Cubic B-spline interpolation of the 4x4 neighbourhood. Smooth, but blurs the image even at pixel centres (it doesn't
pass through the pixel values). ImageMagick: `-interpolate Spline`.
