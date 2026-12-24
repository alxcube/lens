# Lens - ImageMagick Cheatsheet

How ImageMagick command line distortions and options map to Lens arguments and options. All Lens calls here use
[distort()](/api/distortion-api#distort); [distortUnwrap()](/api/distortion-api#distortunwrap) takes the same
arguments.

[[toc]]

## Distortions

### Affine

ImageMagick:

```shell
magick "<input-image>" -distort Affine "<control-points>" "<output-image>"
```

Lens:

```ts
const { image: outputImage } = await distort(
  inputImage,
  "Affine",
  controlPoints
);
```

---

### AffineProjection

ImageMagick:

```shell
magick "<input-image>" \
-distort AffineProjection "<sx>, <rx>, <ry>, <sy>, <tx>, <ty>" \
"<output-image>"
```

Lens:

<!-- prettier-ignore-start -->
```ts
const { image: outputImage } = await distort(
  inputImage,
  "AffineProjection",
  [sx, rx, ry, sy, tx, ty]
);
```
<!-- prettier-ignore-end -->

---

### Arc

ImageMagick:

```shell
magick "<input-image>" \
-distort Arc "<arc-angle>, <rotate-angle>, <outer-radius>, <inner-radius>" \
"<output-image>"
```

Lens:

<!-- prettier-ignore-start -->
```ts
const { image: outputImage } = await distort(
  inputImage,
  "Arc",
  [arcAngle, rotateAngle, outerRadius, innerRadius]
);
```
<!-- prettier-ignore-end -->

---

### Perspective

ImageMagick:

```shell
magick "<input-image>" -distort Perspective "<control-points>" "<output-image>"
```

Lens:

```ts
const { image: outputImage } = await distort(
  inputImage,
  "Perspective",
  controlPoints
);
```

---

### PerspectiveProjection

ImageMagick:

```shell
magick "<input-image>" \
-distort PerspectiveProjection "<sx>, <ry>, <tx>, <rx>, <sy>, <ty>, <px>, <py>" \
"<output-image>"
```

Lens:

```ts
const { image: outputImage } = await distort(
  inputImage,
  "PerspectiveProjection",
  [sx, ry, tx, rx, sy, ty, px, py]
);
```

---

### Polynomial

ImageMagick:

```shell
magick "<input-image>" -distort Polynomial "<order> <control-points>" "<output-image>"
```

Lens:

```ts
const { image: outputImage } = await distort(inputImage, "Polynomial", [
  order,
  ...controlPoints,
]);
```

ImageMagick has no best fit for Polynomial, so `+distort` and `viewport: "bestFit"` give an image of the source size.

---

### ScaleRotateTranslate

ImageMagick:

```shell
magick "<input-image>" \
-distort SRT "<x>,<y> <scale-x>,<scale-y> <angle> <new-x>,<new-y>" \
"<output-image>"
```

Lens (any of the 1 to 7 argument forms, see
[ScaleRotateTranslate](/guide/distortions/scale-rotate-translate#arguments)):

<!-- prettier-ignore-start -->
```ts
const { image: outputImage } = await distort(
  inputImage,
  "ScaleRotateTranslate",
  [x, y, scaleX, scaleY, angle, newX, newY]
);
```
<!-- prettier-ignore-end -->

The short name `"SRT"` works in Lens too. The default centre includes the
[source image offset](#source-image-offset).

---

### RigidAffine

ImageMagick:

```shell
magick "<input-image>" -distort RigidAffine "<control-points>" "<output-image>"
```

Lens:

```ts
const { image: outputImage } = await distort(
  inputImage,
  "RigidAffine",
  controlPoints
);
```

---

### BilinearForward, BilinearReverse

ImageMagick:

```shell
magick "<input-image>" -distort BilinearForward "<control-points>" "<output-image>"
magick "<input-image>" -distort BilinearReverse "<control-points>" "<output-image>"
```

Lens:

```ts
const { image: outputImage } = await distort(
  inputImage,
  "BilinearForward", // or "BilinearReverse"
  controlPoints
);
```

ImageMagick has no best fit for these, so `+distort` and `viewport: "bestFit"` give an image of the source size.

---

### Barrel, BarrelInverse

ImageMagick:

```shell
magick "<input-image>" -distort Barrel "A B C [D] [X Y]" "<output-image>"
magick "<input-image>" -distort Barrel "Ax Bx Cx Dx Ay By Cy Dy [X Y]" "<output-image>"
magick "<input-image>" -distort BarrelInverse "<same arguments>" "<output-image>"
```

Lens:

```ts
const { image: outputImage } = await distort(
  inputImage,
  "Barrel", // or "BarrelInverse"
  [A, B, C] // or [A, B, C, D], [A, B, C, X, Y], [A, B, C, D, X, Y], 8 or 10 arguments
);
```

ImageMagick has no best fit for these, so `+distort` and `viewport: "bestFit"` give an image of the source size.

---

### Polar, DePolar

ImageMagick:

```shell
magick "<input-image>" +distort Polar "Rmax [Rmin [X,Y [StartAngle [EndAngle]]]]" "<output-image>"
magick "<input-image>" +distort DePolar "Rmax [Rmin [X,Y [StartAngle [EndAngle]]]]" "<output-image>"
```

Lens:

```ts
const { image: outputImage } = await distort(
  inputImage,
  "Polar", // or "DePolar"
  [Rmax, Rmin, X, Y, StartAngle, EndAngle], // all optional, X and Y together
  { viewport: "bestFit" } // +distort; omit for -distort
);
```

`Rmax` `0` is the distance to the closest image edge, `-1` the distance to the furthest corner.

---

### Cylinder2Plane, Plane2Cylinder

ImageMagick:

```shell
magick "<input-image>" +distort Cylinder2Plane "fov_angle" "<output-image>"
magick "<input-image>" +distort Plane2Cylinder "fov_angle" "<output-image>"
```

Lens:

```ts
const { image: outputImage } = await distort(
  inputImage,
  "Cylinder2Plane", // or "Plane2Cylinder"
  [fovAngle], // degrees across the image width, (0, 160]
  { viewport: "bestFit" } // +distort; omit for -distort
);
```

---

### Shepards

ImageMagick:

```shell
magick "<input-image>" -distort Shepards "u0,v0 x0,y0 ... un,vn xn,yn" "<output-image>"
magick "<input-image>" -define shepards:power=3 -distort Shepards "u0,v0 x0,y0 ... un,vn xn,yn" "<output-image>"
```

Lens:

```ts
const { image: outputImage } = await distort(
  inputImage,
  "Shepards",
  [u0, v0, x0, y0, /* ... */ un, vn, xn, yn] // power 2
);

// With -define shepards:power=3: pass the mapper instead of the name
const { image: outputImage } = await distort(
  inputImage,
  new Shepards([u0, v0, x0, y0, /* ... */ un, vn, xn, yn], 3)
);
```

---

### Grid (table of places)

ImageMagick: no equivalent (a Lens extension).

Lens:

```ts
// A table of source places (u, v) of a grid of result points, row by row
const mapper = new GridMapper({
  origin: [x0, y0],
  step: [sx, sy],
  columns,
  rows,
  places, // NaN = no place
  interpolation: "bicubic", // or "bilinear"
});
const { image: outputImage } = await distort(inputImage, mapper, { viewport });

// Or a table approximating any mapper within 0.05 result pixels
const table = GridMapper.fromMapper(customMapper, viewport, { maxError: 0.05 });
// Runs on the GPU backend too (one shader for any table)
```

---

## Resampling

### EWA

EWA resampling is the default in both ImageMagick and Lens.

### Interpolated color lookup

ImageMagick:

```shell {2}
magick "<input-image>" \
-filter point \
-distort ...
```

Lens:

```ts {2}
distort(image, distortion, args, {
  preferredResampler: "point",
});
```

---

### Supersampling

ImageMagick:

```shell {2}
magick "<input-image>" \
-set option:distort:scale <factor> \
-distort ...
```

Lens:

```ts {2}
distort(image, distortion, args, {
  outputScaling: factor,
});
```

---

## Resample filter

::: tip
See the list of [supported filters](/guide/supported-imagemagick-features#resample-filters).
:::

The default filter is `RobidouxSharp` in Lens and `Robidoux` in ImageMagick. Pass `filter: "Robidoux"` to match
ImageMagick without `-filter`.

ImageMagick:

```shell {2}
magick "<input-image>" \
-filter <filter-name> \
-distort ...
```

Lens:

```ts {2}
distort(image, distortion, args, {
  filter: filterName,
});
```

### Filter blur and window support

ImageMagick:

```shell {2-3}
magick "<input-image>" \
-filter Lanczos -define filter:blur=1.2 \
-define filter:win-support=4 \
-distort ...
```

Lens:

```ts {3-4}
distort(image, distortion, args, {
  filter: FilterName.LANCZOS,
  filterBlur: 1.2,
  filterWindowSupport: 4,
});
```

---

## Virtual pixel method

::: tip
The example uses the `transparent` method (the Lens default; ImageMagick's default is `edge`); any
[supported virtual pixel method](/guide/supported-imagemagick-features#virtual-pixel-methods) works the same way.
:::

ImageMagick:

```shell {2}
magick "<input-image>" \
-virtual-pixel transparent \
-distort ...
```

Lens:

```ts {4}
import { distort, VirtualPixelMethod } from "@alxcube/lens";
// ...
distort(image, distortion, args, {
  virtualPixelMethod: VirtualPixelMethod.TRANSPARENT,
});
```

---

## Interpolation method

::: tip
The example uses the `integer` method; any of the methods in the table works the same way. Both default to
`Bilinear`.
:::

| ImageMagick `-interpolate` | Lens `InterpolationMethod` |
| -------------------------- | -------------------------- |
| `Average`                  | `AVERAGE`                  |
| `Average9`                 | `AVERAGE_9`                |
| `Average16`                | `AVERAGE_16`               |
| `Background`               | `BACKGROUND`               |
| `Bilinear`                 | `BILINEAR`                 |
| `Blend`                    | `BLEND`                    |
| `Catrom`                   | `CATROM`                   |
| `Integer`                  | `INTEGER`                  |
| `Mesh`                     | `MESH`                     |
| `Nearest`                  | `NEAREST`                  |
| `Spline`                   | `SPLINE`                   |

ImageMagick:

```shell {2}
magick "<input-image>" \
-interpolate integer \
-distort ...
```

Lens:

```ts {4}
import { distort, InterpolationMethod } from "@alxcube/lens";
// ...
distort(image, distortion, args, {
  interpolationMethod: InterpolationMethod.INTEGER,
});
```

---

## Options

### Best-fit output viewport

ImageMagick (`+distort` instead of `-distort`):

```shell
magick "<input-image>" +distort ...
```

Lens:

```ts {2,6}
distort(image, distortion, args, {
  viewport: "bestFit",
});
// or
distort(image, distortion, args, {
  viewport: true,
});
```

---

### Custom output viewport

ImageMagick:

```shell {2}
magick "<input-image>" \
-define distort:viewport=<width>x<height>+<offset-x>+<offset-y> \
-distort ...
```

Lens:

```ts {6-11}
distort(image, distortion, args, {
  viewport: { width: width, height: height, x: offsetX, y: offsetY },
});
// or
distort(image, distortion, args, {
  viewport: {
    x1: offsetX,
    y1: offsetY,
    x2: offsetX + width - 1,
    y2: offsetY + height - 1,
  },
});
```

---

### Repage

#### Set custom viewport

ImageMagick:

```shell {3}
magick "<input-image>" \
+distort <distortion> "<args>" \
-repage <width>x<height>+<offset-x>+<offset-y> \
"<output-image>"
```

Lens:

```ts {2}
distort(inputImage, distortion, args, {
  repage: { width: width, height: height, x: offsetX, y: offsetY },
  viewport: true,
});
```

---

#### Set custom offset

ImageMagick:

```shell {3}
magick "<input-image>" \
+distort <distortion> "<args>" \
-repage +<offset-x>+<offset-y> \
"<output-image>"
```

Lens:

```ts {2}
distort(inputImage, distortion, args, {
  repage: [offsetX, offsetY],
  viewport: true,
});
```

---

#### Reset offset

ImageMagick:

```shell {3}
magick "<input-image>" \
+distort <distortion> "<args>" \
+repage \
"<output-image>"
```

Lens:

```ts {2}
distort(inputImage, distortion, args, {
  repage: true,
  viewport: true,
});
```

---

### Source image offset

ImageMagick:

```shell {2}
magick "<input-image>" \
-repage +<offset-x>+<offset-y> \
-distort ...
```

Lens:

```ts {2}
distort(inputImage, distortion, args, {
  imageViewportOffset: [offsetX, offsetY],
});
```

As in ImageMagick, the offset moves offset-dependent defaults such as the default centre, but moves the image only
with a best fit (`+distort`, `viewport: "bestFit"`). See
[Source image offset](/guide/basic-concepts/virtual-viewport#source-image-offset).

---

### Image background color

ImageMagick:

```shell {2}
magick "<input-image>" \
-background <color> \
-distort ...
```

Lens (see the [supported color formats](/api/distortion-api#imagebackgroundcolor)):

```ts {2}
distort(inputImage, distortion, args, {
  imageBackgroundColor: color,
});
```

---

### Matte color

ImageMagick:

```shell {2}
magick "<input-image>" \
-mattecolor <color> \
-distort ...
```

Lens (see the [supported color formats](/api/distortion-api#imagebackgroundcolor)):

```ts {2}
distort(inputImage, distortion, args, {
  matteColor: color,
});
```

---

### GPU backend

ImageMagick: no equivalent option (its OpenCL acceleration is switched on by the build, not per command).

Lens (needs WebGPU; every built-in distortion with EWA (any filter) or the point resampler, any interpolation and
virtual pixel method, output scaling, images of any size; `"auto"` uses the GPU only for outputs large enough to pay
off; anything else runs on CPU, and `result.fallbackReason` says why; in Node.js pass `gpu: create([])` of the
`webgpu` package; see the [GPU backend guide](/guide/gpu)):

```ts {1,3,5}
import { prepareGpu, registerGpuBackend } from "@alxcube/lens/gpu";

registerGpuBackend();
await prepareGpu(); // optional: "auto" uses the GPU from 256 × 256 px at once
distort(inputImage, distortion, args, {
  backend: "auto", // or "gpu"
  virtualPixelMethod: VirtualPixelMethod.EDGE,
});
```
