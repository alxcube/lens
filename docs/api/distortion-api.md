# Distortion API

## distort()

- Type:

```ts
declare function distort<
  ResourceType,
  K extends keyof ReversePixelMapperFactoriesPoolKeyMap,
>(
  image: ResourceType | ImageAdapter<ResourceType>,
  distortion: K,
  args: GetReversePixelMapperFactoryArgs<K>,
  options?: DistortionServiceOptions
): Promise<DistortionResult<ResourceType>>;

declare function distort<ResourceType>(
  image: ResourceType | ImageAdapter<ResourceType>,
  reversePixelMapper: ReversePixelMapper,
  options?: DistortionServiceOptions
): Promise<DistortionResult<ResourceType>>;
```

- Params (overload 1):
  - `image: ResourceType | ImageAdapter<ResourceType>` - Source image
  - `distortion` - distortion name: a [Distortion](/api/distortion) enum value or the same string.
  - `args` - distortion arguments, an array of numbers. Its type depends on the distortion (e.g. 1 to 4 numbers for
    `Arc`).
  - `options?: DistortionServiceOptions` - options.
- Params (overload 2):
  - `image: ResourceType | ImageAdapter<ResourceType>` - Source image
  - `reversePixelMapper: ReversePixelMapper` - [ReversePixelMapper](/api/reverse-pixel-mapper) interface implementation.
  - `options?: DistortionServiceOptions`
- Returns: `Promise<DistortionResult<ResourceType>>`

The usual form is _overload 1_: it takes the source image, a distortion name, the distortion arguments and options,
and returns a Promise of a [DistortionResult](#distortionresult-interface) with the distorted image.

The source image is either a supported image resource (`HTMLCanvasElement`, `OffscreenCanvas` or
[raw RGBA data](/api/image-data-adapter#imagedatalike)) or an [ImageAdapter](/api/image-adapter).

_Overload 2_ takes a [ReversePixelMapper](/api/reverse-pixel-mapper) instead of the name and arguments: one from an
earlier `DistortionResult.distortion`, a mapper created with its class (e.g. `new Shepards(points, power)`), or your
own implementation.

The options are described [below](#distortionserviceoptions-type).

Invalid arguments reject the Promise before any pixel is processed: `InvalidArgumentsLength` for a wrong number of arguments,
`InvalidArgument` for an invalid value (both extend `LensException`), `RangeError` for an unknown distortion name.

## DistortionResult interface

```ts
interface DistortionResult<ResourceType> {
  image: ImageAdapter<ResourceType>;
  distortion: ReversePixelMapper;
  startTimestamp: number;
  endTimestamp: number;
  duration: number;
  weightLookupTable?: number[];
  backend: "cpu" | "gpu";
  fallbackReason?: GpuFallbackReason;
}
```

### image

- Type: `ImageAdapter<ResourceType>`

[ImageAdapter](/api/image-adapter) of the distorted image. It holds the image resource and its virtual viewport.

---

### distortion

- Type: `ReversePixelMapper`

The [ReversePixelMapper](/api/reverse-pixel-mapper) used for the distortion. Use it to inspect the computed
coefficients, or to apply the same distortion to another image with _overload 2_ of `distort()`.

---

### startTimestamp

- Type: `number`

Time the distortion processing started (`Date.now()`).

---

### endTimestamp

- Type: `number`

Time the distortion processing finished (`Date.now()`).

---

### duration

- Type: `number`

Duration of the distortion processing, in milliseconds.

---

### weightLookupTable

- Type: `number[]`

The 1024 filter weights that EWA resampling looked up, computed from the `ResampleFilter`. Only set when EWA
resampling was used.

### backend

- Type: `"cpu" | "gpu"`

The backend the distortion ran on.

### fallbackReason

- Type: `GpuFallbackReason`

Why a distortion with [`backend: "gpu"`](#backend-1) ran on CPU: `"gpu-not-registered"`, `"webgpu-unavailable"`,
`"no-adapter"`, `"unsupported-mapper"`, `"unsupported-resampler"`, `"unsupported-interpolation"`,
`"unsupported-virtual-pixel-method"`, `"unsupported-option"`, `"unsupported-image"`, `"image-too-large"`,
`"mapper-too-large"` (the mapper's coefficients exceed the device's buffer limit: Shepards with millions of control
points) or `"ewa-too-heavy"` (an EWA ellipse covers too many source pixels to scan safely on the GPU, see
[backend](#backend-1)). Every built-in interpolation and virtual pixel method runs on GPU: `"unsupported-interpolation"` and
`"unsupported-virtual-pixel-method"` only come with a value outside `InterpolationMethod` / `VirtualPixelMethod`.
Both built-in resamplers (point and EWA, with any filter) run on GPU: `"unsupported-resampler"` only comes with a
custom color resampler. Not set when it ran on GPU or another backend was asked for.

## DistortionServiceOptions type

```ts
type DistortionServiceOptions = {
  viewport?: "bestFit" | boolean | ViewportLiteral;
  virtualPixelMethod?: VirtualPixelMethod;
  interpolationMethod?: InterpolationMethod;
  imageBackgroundColor?: Color | string;
  imageViewportOffset?: Point;
  outputScaling?: number;
  preferredResampler?: "point" | "ewa" | string;
  filter?: FilterName | ResampleFilterPreset | ResampleFilter;
  filterBlur?: number;
  filterWindowSupport?: number;
  matteColor?: Color | string;
  repage?: boolean | Point | ViewportLiteral;
  abortSignal?: AbortSignal;
  asyncTimeout?: number;
  backend?: "cpu" | "gpu" | "auto";
  gpu?: GPU | GPUDevice;
};
```

### viewport

- Type: `"bestFit" | boolean | ViewportLiteral`
- Default value: `undefined`

Sets the output image [viewport](/guide/basic-concepts/virtual-viewport):

- `true` or `"bestFit"`: a best-fit viewport that holds the whole distorted image (ImageMagick's `+distort`). For a
  distortion without best fit, the source image viewport is used.
- A [ViewportLiteral](/api/types#viewportliteral) (or a [Viewport](/api/viewport)): exactly this viewport
  (ImageMagick's `-define distort:viewport`).
- `false` or omitted: the source image viewport (ImageMagick's `-distort`). `Arc` always uses its best fit here.

::: info
A viewport you provide always wins, even for `Arc`.
:::

---

### virtualPixelMethod

- Type: `VirtualPixelMethod`
- Default value: `VirtualPixelMethod.TRANSPARENT`

Sets the [virtual pixel method](/guide/basic-concepts/virtual-pixels-and-matte): one of the
[VirtualPixelMethod](/api/virtual-pixel-method) values.

---

### interpolationMethod

- Type: `InterpolationMethod`
- Default value: `InterpolationMethod.BILINEAR`

Sets the color interpolation method: one of the [InterpolationMethod](/api/interpolation-method) values. It is used
for every pixel with `preferredResampler: "point"`, and with EWA resampling only where the filter weights give no
usable result. ImageMagick does the same with its `-interpolate` setting, and also defaults to Bilinear.

---

### imageBackgroundColor

- Type: `Color | string`
- Default value: `[0, 0, 0, 0]`

Sets the image background color, used by the `BACKGROUND` virtual pixel and interpolation methods (ImageMagick's
`-background`). Either a [Color](/api/types#color) or a string:

- hex: `"#fff"`, `"#ffffff"`, `"#ffffffff"` (with alpha);
- `"rgb(255, 255, 255)"`, `"rgba(255, 255, 255, 0.5)"`, also with percentages: `"rgb(100%, 100%, 100%)"`;
- `"transparent"`.

A string that can't be parsed is treated as the default color.

---

### imageViewportOffset

- Type: `Point`
- Default value: `undefined`

Adds an offset to the source image viewport: ImageMagick's page offset (`-page` / `-repage` before `-distort`).
It is handled as in ImageMagick: offset-dependent defaults such as the default centre include it, but the offset is
subtracted from the source lookup only in a best-fit distortion (`viewport: "bestFit"` or `true`), and never for Arc.
Without a best fit the image doesn't move, and without a `viewport` option the result starts at `(0, 0)`. See
[Source image offset](/guide/basic-concepts/virtual-viewport#source-image-offset).

You can also set the offset on an [ImageAdapter](/api/image-adapter) yourself; it works the same way (Lens removes it
for the distortion when it isn't subtracted, and restores it afterwards):

```ts {2-3,6}
import { Canvas, distort } from "@alxcube/lens";
const offsetX = 100;
const offsetY = 200;
const image: OffscreenCanvas = drawImageToDistort();
const adapter = new Canvas(image);
adapter.getViewport().offset(offsetX, offsetY);
const result = await distort(adapter, distortion, args);
```

Without an adapter of your own, use the option:

```ts {2-3,6}
import { distort } from "@alxcube/lens";
const offsetX = 100;
const offsetY = 200;
const image: OffscreenCanvas = drawImageToDistort();
const result = await distort(image, distortion, args, {
  imageViewportOffset: [offsetX, offsetY],
});
```

---

### outputScaling

- Type: `number`
- Default value: `1`

The [supersampling](/guide/basic-concepts/pixel-color-lookup#supersampling) factor, `>= 1` (ImageMagick's
`-set option:distort:scale`). It doesn't change the output size: Lens renders the result `outputScaling` times larger
and then scales it down to the normal size.

---

### preferredResampler

- Type: `"point" | "ewa"`
- Default value: `"ewa"`

`"point"` turns off EWA resampling and uses [interpolated lookup](/guide/basic-concepts/ewa-resampling-and-filters#interpolated-or-direct-color-lookup)
(ImageMagick's `-filter point`): much faster, but it aliases where the image is shrunk. A custom `ReversePixelMapper`
that doesn't implement [EwaReversePixelMapper](/api/reverse-pixel-mapper#ewareversepixelmapper-interface) needs
`"point"`: EWA throws `InvalidArgument` for it.

---

### filter

- Type: `FilterName | ResampleFilterPreset | ResampleFilter`
- Default value: `"RobidouxSharp"`

The [resample filter](/api/resample-filter) for EWA resampling (ImageMagick's `-filter`): a built-in
[filter name](/api/filter-name), a custom [filter preset](/api/resample-filter#resamplefilterpreset-interface), or a
`ResampleFilter` instance.

::: info
ImageMagick's default for `-distort` is `Robidoux`. To match ImageMagick's output without `-filter`, pass
`filter: "Robidoux"`.
:::

---

### filterBlur

- Type: `number`
- Default value: `1`

Multiplies the `blur` setting of the used filter preset (`1` for most presets), as ImageMagick's
`-define filter:blur` does. Values `> 1` blur, values `< 1` sharpen.

---

### filterWindowSupport

- Type: `number`
- Default value: `undefined`

Replaces the preset's `windowSupport` (which defaults to its `support`). Like ImageMagick's
`-define filter:win-support`, it also rescales the window function: the preset `scale` is multiplied by the old window
support and divided by the new one.

---

### matteColor

- Type: `Color | string`
- Default value: `[0, 0, 0, 0]`

Sets the [matte color](/guide/basic-concepts/virtual-pixels-and-matte#invalid-distortion-pixels-matte) for pixels
where the distortion is undefined (ImageMagick's `-mattecolor`). Same formats as
[imageBackgroundColor](#imagebackgroundcolor).

---

### repage

- Type: `boolean | Point | ViewportLiteral`
- Default value: `false`

Changes the output image viewport after the distortion, like ImageMagick's `-repage` after `-distort`:

- `true`: resets the viewport offset to `(0, 0)` (`+repage`);
- a [Point](/api/types#point): sets the viewport offset to it;
- a [ViewportLiteral](/api/types#viewportliteral): sets the viewport to it;
- `false`: keeps the viewport.

---

### abortSignal

- Type: `AbortSignal`
- Default value: `undefined`

An `AbortSignal` to abort the distortion. The returned Promise then rejects with the signal's `reason`, or with an
`AbortException` if the reason isn't an `Error`.

Abort after a timeout:

```ts {2}
const result = await distort(image, name, args, {
  abortSignal: AbortSignal.timeout(2000),
});
```

Abort manually:

```ts {6}
const abortController = new AbortController();
document
  .querySelector("#abort-button")
  ?.addEventListener("click", () => abortController.abort());
const result = await distort(image, name, args, {
  abortSignal: abortController.signal,
});
```

---

### asyncTimeout

- Type: `number`
- Default value: `50`

Lens processes pixels for at most this many milliseconds at a time, then yields to the event loop, so a long distortion
doesn't block the page.

### backend

- Type: `"cpu" | "gpu" | "auto"`
- Default value: `"cpu"`

`"gpu"` runs the distortion as a WebGPU compute shader. It needs the GPU backend from the `@alxcube/lens/gpu` subpath,
registered once:

```ts
import { distort, VirtualPixelMethod } from "@alxcube/lens";
import { registerGpuBackend } from "@alxcube/lens/gpu";

registerGpuBackend();
const result = await distort(image, "SRT", [0.5, 30], {
  backend: "gpu",
  virtualPixelMethod: VirtualPixelMethod.EDGE,
});
result.backend; // "gpu", or "cpu" with result.fallbackReason
```

::: warning Experimental (2.2 development)
For now the GPU backend supports EWA resampling and the point resampler, with every interpolation and virtual pixel
method, at output scaling 1. Custom resamplers run on CPU (`"unsupported-resampler"`), as does anything else the GPU
doesn't support; the result says why ([`fallbackReason`](#fallbackreason)).
:::

The GPU runs the mappers of every built-in distortion:

| Distortion                                                        | GPU | Notes                                                                                                                                                                          |
| ----------------------------------------------------------------- | --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Affine, AffineProjection, ScaleRotateTranslate (SRT), RigidAffine | yes |                                                                                                                                                                                |
| Perspective, PerspectiveProjection                                | yes | Matte beyond the horizon and the anti-aliased horizon band as on CPU.                                                                                                          |
| BilinearForward                                                   | yes | Matte where the mapping has no solution, as on CPU.                                                                                                                            |
| BilinearReverse, Polynomial (orders 1 to 5)                       | yes |                                                                                                                                                                                |
| Arc, Polar, DePolar                                               | yes |                                                                                                                                                                                |
| Cylinder2Plane, Plane2Cylinder                                    | yes | Plane2Cylinder: matte beyond the horizon, as on CPU.                                                                                                                           |
| Barrel, BarrelInverse                                             | yes |                                                                                                                                                                                |
| Shepards                                                          | yes | Cost grows with output pixels × control points. Runs on CPU (`"mapper-too-large"`) only when the control points exceed the device's storage buffer limit (millions of points). |

A custom [reverse pixel mapper](/api/reverse-pixel-mapper), or a subclass of a built-in one, runs on CPU
(`fallbackReason: "unsupported-mapper"`): the GPU has no code for it.

Both built-in [resamplers](#preferredresampler) run on the GPU:

| Resampler                  | GPU | Notes                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| -------------------------- | --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| EWA (`"ewa"`, the default) | yes | Every [filter](#filter): built-in, a preset or a custom `ResampleFilter`. The GPU uses the same 1024-entry weight lookup table as the CPU (the [`weightLookupTable`](#weightlookuptable) of the result), so a custom filter's `getWeight()` is called on CPU only. The 'too large ellipse' shortcuts (average color, interpolation) and the matte are as on CPU. Every mapper runs EWA on the GPU, with its partial derivatives in WGSL. |
| Point (`"point"`)          | yes | With every interpolation and virtual pixel method, see below.                                                                                                                                                                                                                                                                                                                                                                            |
| A custom `ColorResampler`  | no  | Runs on CPU (`"unsupported-resampler"`).                                                                                                                                                                                                                                                                                                                                                                                                 |

With EWA, one output pixel reads every source pixel under its ellipse: a strong scale-down, or the pixels next to a
Perspective horizon (whose ellipses span up to 16 times the source area), cost much more per pixel than the point
resampler, on CPU as on GPU. The GPU scans each ellipse in one invocation, so the most expensive pixel sets the
shortest time a distortion can take. When an ellipse would cover more than about 4 million source pixels (about 0.4 s
on a laptop RTX 4070, beyond which the GPU watchdog, 2 s on Windows, is within reach), the distortion runs on CPU with
`fallbackReason: "ewa-too-heavy"`. This happens next to a Perspective horizon of a source larger than about 512×512
pixels, with virtual pixel methods that make the sky expensive (Edge, Tile, Mirror and their variants; with
Transparent, Background or a color, the ellipses beyond the source are skipped). The GPU estimates this before running
the distortion.

Every [interpolation method](/api/interpolation-method) and every
[virtual pixel method](/api/virtual-pixel-method) runs on the GPU, in any combination, with either resampler (EWA uses
the interpolation method where it falls back to direct lookup):

| Interpolation method                           | GPU | Notes                                                                                                                   |
| ---------------------------------------------- | --- | ----------------------------------------------------------------------------------------------------------------------- |
| Bilinear, Catrom, Spline, Mesh                 | yes | At most one level per channel from the CPU result. Mesh compares luma exactly (in integers) to pick its triangle.       |
| Nearest, Integer, Average, Average9, Average16 | yes | Same pixels as on CPU, but for a mapped coordinate within about 1e-5 of a pixel edge. Average rounds exactly as on CPU. |
| Blend                                          | yes | As Nearest at pixel edges and at the 0.25 / 0.75 steps; elsewhere at most one level from the CPU result.                |
| Background                                     | yes | Exact.                                                                                                                  |

| Virtual pixel method                                                                   | GPU | Notes                                                                                                                                                             |
| -------------------------------------------------------------------------------------- | --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Edge, Tile, Mirror, HorizontalTile, VerticalTile, HorizontalTileEdge, VerticalTileEdge | yes | Exact for a given pixel index. Near a Perspective horizon, where source coordinates reach 10⁴ and more, 32-bit coordinates can wrap to another tile pixel.        |
| Background, Transparent, Black, Gray, White                                            | yes | Exact. Gray is 127.5, as on CPU: interpolating a block of gray virtual pixels gives 127.5, which either backend may round to 127 or 128.                          |
| Random                                                                                 | yes | Uniformly random source pixels, as on CPU, from a hash-based generator seeded per run. The pixels picked differ from the CPU's (as from one CPU run to the next). |

The GPU computes in 32-bit floats, the CPU in 64-bit ones. With Bilinear interpolation results differ by at most one
level per channel; with Nearest, a mapped coordinate within about 1e-5 of a pixel edge may pick the neighbouring pixel
(see the tables above for the other methods). With EWA, results differ by at most one level per channel as composited
(color scaled by alpha): the color of a nearly transparent result pixel (alpha below about 40) is a quotient of small
sums and can differ by several levels, invisibly. A pixel can also differ more where a threshold decides between two
results on either backend's rounding: the Box filter's edge, and the switch from the weighted average to direct
interpolation where the weights of opaque pixels cancel out next to transparent areas (one pixel in tens of thousands).
Colors are computed in 0–255 units as on CPU, so sums of pixel values and halves round the same way.
Lens prepares the coefficients so that 32 bits are enough: Polynomial coefficients are rewritten for coordinates centred
on the output, the BilinearForward root is computed in a form that doesn't cancel, and sine, cosine and arctangent are
computed by Lens itself (WGSL's built-ins may be off by a fraction of a pixel on some devices). A pixel right on a
validity boundary (where BilinearForward has exactly one solution) can be matte on one backend and not on the other.
Next to a Perspective horizon, where source coordinates reach 10⁴ and more, a few pixels in the horizon band differ more
(about 0.01 % of the output).
`"auto"` is reserved for picking the backend by image size; for now it is the same as `"cpu"`.

### gpu

- Type: `GPU | GPUDevice`
- Default value: `navigator.gpu`

The WebGPU entry point for `backend: "gpu"`. A `GPU` object's device is requested once and cached. In Node.js, pass
`create([])` of the [`webgpu`](https://www.npmjs.com/package/webgpu) package (Lens doesn't depend on it).

## distortUnwrap()

- Type:

```ts
declare function distortUnwrap<
  ResourceType,
  K extends keyof ReversePixelMapperFactoriesPoolKeyMap,
>(
  image: ResourceType | ImageAdapter<ResourceType>,
  distortion: K,
  args: GetReversePixelMapperFactoryArgs<K>,
  options?: DistortionServiceOptions
): Promise<ResourceType>;

declare function distortUnwrap<ResourceType>(
  image: ResourceType | ImageAdapter<ResourceType>,
  reversePixelMapper: ReversePixelMapper,
  options?: DistortionServiceOptions
): Promise<ResourceType>;
```

- Params (overload 1):
  - `image: ResourceType | ImageAdapter<ResourceType>` - Source image
  - `distortion` - distortion name: a [Distortion](/api/distortion) enum value or the same string.
  - `args` - distortion arguments, an array of numbers. Its type depends on the distortion (e.g. 1 to 4 numbers for
    `Arc`).
  - `options?: DistortionServiceOptions` - options.
- Params (overload 2):
  - `image: ResourceType | ImageAdapter<ResourceType>` - Source image
  - `reversePixelMapper: ReversePixelMapper` - [ReversePixelMapper](/api/reverse-pixel-mapper) interface implementation.
  - `options?: DistortionServiceOptions`
- Returns: `Promise<ResourceType>`

Same as [distort()](#distort), but resolves with the distorted image resource itself
(`result.image.getResource()`). Use it when you need neither the virtual viewport nor the other result details.
