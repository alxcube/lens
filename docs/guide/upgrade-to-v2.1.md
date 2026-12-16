# Upgrading from v2.0 to v2.1

Lens 2.1 changes one return type in the public API (see
[`PerspectiveFactory.create()` can return `Affine`](#perspectivefactory-create-can-return-affine)) and how a source
offset is handled (see [Source offset follows ImageMagick](#source-offset-follows-imagemagick)); other code written
for 2.0 compiles and runs unchanged. What mostly changes is **output**.
Lens now matches ImageMagick much more closely, so the same `distort()` call can give slightly different pixels than in
2.0. If you compare Lens output against stored images (snapshot or golden tests), expect to regenerate them.

This page lists every change that can affect existing code or output, and how to restore the 2.0 behaviour where that
is possible. The full list of changes is in the [changelog](/api/changelog).

[[toc]]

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
| Custom filters with a non-`Box` window apply the window at the ellipse center too, and `filterWindowSupport` rescales the window function. | Only [custom filter presets](/api/resample-filter#resamplefilterpreset-interface) with a window other than `Box`. |
| The `GRAY` virtual pixel color is 127.5 (half of the quantum range), as in ImageMagick, instead of 127. | `virtualPixelMethod: GRAY`: one level lighter. |
| `Arc` with 3 arguments (`[angle, rotation, outerRadius]`) uses the outer radius. In 2.0 it was ignored unless the inner radius was also given. Equal inner and outer radius throw `InvalidArgument`. | `Arc` with exactly 3 arguments: output size and radial scale change. |
| `Polynomial` rejects non-integer orders other than `1.5` with `InvalidArgument`. | Orders like `1.2`, which 2.0 accepted. |
| With supersampling, the anti-aliased horizon of `Perspective` / `PerspectiveProjection` is one output pixel wide, as in ImageMagick. In 2.0 it was `outputScaling` times wider and could show matte color on the ground side of the horizon. | `outputScaling` > 1 with a visible horizon. |
| `Perspective` with 1 to 3 control points falls back to `Affine`, as in ImageMagick, instead of throwing `InvalidArgumentsLength`. | Code that relied on the error. See also the next section. |

## Source offset follows ImageMagick

The source offset (`imageViewportOffset`, or an offset set on the source adapter's viewport) now works like
ImageMagick's page offset. In 2.0 it was always subtracted from the source lookup, so the image always moved with its
offset, and the result had the offset source viewport. Now:

| Call | 2.0 | 2.1 (as ImageMagick) |
| --- | --- | --- |
| No `viewport`, or a distortion without best fit (e.g. `Polynomial`) | Image moves with the offset; result at the offset | The offset only moves the default centre; the image stays; result at `(0, 0)` (`-distort`) |
| `viewport: "bestFit"` / `true` with best fit | Image moves with the offset | Unchanged (`+distort`) |
| User-provided `viewport` | Image moves with the offset | The offset only moves the default centre (`-distort -define distort:viewport=…`) |
| `Arc` | Image moves with the offset | The image moves against the offset: ImageMagick adds the offset to Arc's lookup and never subtracts it |

Calls without an offset are not affected. There is no option for the 2.0 behaviour. To keep the image moving with its
offset, leave the offset out, give coordinates (control points, centres) relative to the image instead of the virtual
canvas, and move the result by the offset yourself:

```ts
const result = await distort(image, "SRT", [30], {
  imageViewportOffset: [10, 5], // [!code --]
});
result.image.getViewport().offset(10, 5); // [!code ++]
```

## `PerspectiveFactory.create()` can return `Affine`

Because of the fallback above, `PerspectiveFactory.create()` now returns `Perspective | Affine` instead of
`Perspective`. Calls through `distort()` / `distortUnwrap()` are not affected. TypeScript code that calls the factory
directly and annotates or uses the result as `Perspective` gets a compile error. Narrow the result when you need
`Perspective`-only members (`denominator`):

```ts
import { Perspective, PerspectiveFactory } from "@alxcube/lens";

const mapper = new PerspectiveFactory().create(controlPoints);
if (mapper instanceof Perspective) {
  console.log(mapper.denominator);
}
```

With at least 4 control points the result is always a `Perspective`, as in 2.0.

## Custom resample filters: `blur` is clamped

A [resample filter](/api/resample-filter) `blur` below `1e-12`, including `0`, negative values and `NaN`, is now raised
to `1e-12`, as in ImageMagick. In 2.0 such values produced `NaN` weights and broken output, so working code isn't
affected.

## `filterBlur` multiplies the preset blur

`filterBlur` now multiplies the [filter preset](/api/resample-filter#resamplefilterpreset-interface) `blur`, as
ImageMagick's `-define filter:blur` does. In 2.0 it replaced it. All built-in 2.0 presets have `blur` 1, so their
output doesn't change. If you combine a custom preset that sets its own `blur` with `filterBlur`, pass
`filterBlur: wanted / preset.blur` (or set `blur` in the preset and drop `filterBlur`) to get the old result.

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
