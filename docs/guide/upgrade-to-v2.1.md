# Upgrading from v2.0 to v2.1

Lens 2.1 doesn't change the public API: code written for 2.0 compiles and runs unchanged. What changes is **output**.
Lens now matches ImageMagick much more closely, so the same `distort()` call can give slightly different pixels than in
2.0. If you compare Lens output against stored images (snapshot or golden tests), expect to regenerate them.

This page lists every change that can affect existing code or output, and how to restore the 2.0 behaviour where that
is possible. The full list of changes is in the [changelog](/api/changelog).

[[toc]]

## Minimum browser versions raised

Lens 2.0 supported Chrome 87, Edge 88, Firefox 78 and Safari 14. Lens 2.1 requires Chrome / Edge 111, Firefox 114 and
Safari 16.4 (macOS and iOS); see [Browser support](/guide/getting-started#browser-support). Node.js isn't affected.

If you need older browsers, transpile Lens together with your code (e.g. with `@vitejs/plugin-legacy` or Babel), or
stay on 2.0.x.

## Default interpolation method is now Bilinear

The default `interpolationMethod` changed from `AVERAGE` to `BILINEAR`, which is also ImageMagick's default.

When you don't set `interpolationMethod`:

- With `preferredResampler: "point"`, every pixel is now interpolated bilinearly instead of averaging its 4 neighbours.
  Output is smoother, and transparent pixels no longer bleed their color into edges.
- With EWA (the default resampler), only the few edge pixels where EWA falls back to interpolation change.

To keep the 2.0 output, set the method explicitly:

```ts
import { distort, InterpolationMethod } from "@alxcube/lens";

const result = await distort(image, "Arc", [60], {
  interpolationMethod: InterpolationMethod.AVERAGE, // [!code ++]
});
```

See [InterpolationMethod](/api/interpolation-method) for the six new methods added in 2.1.

## Output changes from bug fixes

These were bugs: 2.0 didn't do what ImageMagick does. They are fixed in 2.1 and there is no option to get the old
output back.

| What changed | Who is affected |
| --- | --- |
| EWA scans the whole ellipse, including its last scanline, with ImageMagick's integer scanline width. Edges get the filter's ringing on both sides. | Every distortion that uses EWA resampling (the default). Differences are small and mostly along edges. |
| Where EWA can't compute a color (e.g. image edges where only the negative filter lobe covers opaque pixels), it falls back to interpolation in more cases, as ImageMagick does. | EWA output near image edges. |
| Partially valid pixels are blended with `matteColor` weighting each color by its alpha. A transparent matte no longer darkens the anti-aliased horizon. | `Perspective` / `PerspectiveProjection` with a visible horizon. |
| `Polynomial` computes its partial derivatives correctly. In 2.0 only the last polynomial term was used, so the EWA ellipse was wrong. | Every `Polynomial` distortion with EWA. This change can be clearly visible. |
| The `Box` filter uses support `sqrt(2)/2` for EWA, as ImageMagick does, instead of `0.5`. | `filter: "Box"`: 2.0 output was blocky or had missing pixels. |
| `HORIZONTAL_TILE_EDGE` / `VERTICAL_TILE_EDGE` keep tiling along the tiled axis outside the image, instead of acting like `EDGE` there. | These two [virtual pixel methods](/api/virtual-pixel-method). |
| The `GRAY` virtual pixel color is 127.5 (half of the quantum range), as in ImageMagick, instead of 127. | `virtualPixelMethod: GRAY`: one level lighter. |

## Custom resample filters: `blur` is clamped

A [resample filter](/api/resample-filter) `blur` below `1e-12`, including `0`, negative values and `NaN`, is now raised
to `1e-12`, as in ImageMagick. In 2.0 such values produced `NaN` weights and broken output, so working code isn't
affected.

## Image adapters

Lens 2.1 adds [ImageDataAdapter](/api/image-data-adapter), registered by default. It accepts raw RGBA data
(`{ width, height, data }`): browser `ImageData`, sharp raw output, pngjs images, a Jimp `bitmap`. Lens now works in
Node.js without extra packages. `@alxcube/lens-jimp` keeps working, but you don't need it anymore.

If you registered your own `ImageAdapterFactory` for resources shaped like `{ width, height, data }`, the built-in
factory now matches them first, because it is registered before yours. Pass your adapter instance to `distort()`
directly, or move the built-in factory behind yours:

```ts
import { serviceContainer } from "@alxcube/lens";

const pool = serviceContainer.resolve("ImageAdapterFactoriesPool");
const imageDataFactory = pool.get("ImageData");
pool.remove("ImageData");
pool.add("MyRawImage", new MyRawImageAdapterFactory());
pool.add("ImageData", imageDataFactory);
```
