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

The backend the distortion ran on: `"cpu"` with [`backend: "cpu"`](#backend-1) (the default) and whenever the
distortion fell back to the CPU (see [`fallbackReason`](#fallbackreason)), `"gpu"` when it ran on the GPU.

### fallbackReason

- Type: `GpuFallbackReason`

Why a distortion with [`backend: "gpu"` or `"auto"`](#backend-1) ran on CPU. Not set when it ran on GPU, or with
`backend: "cpu"`.

| Reason                               | When                                                                                                                                                                                                            |
| ------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `"gpu-not-registered"`               | `registerGpuBackend()` from `@alxcube/lens/gpu` wasn't called (with `"auto"` too).                                                                                                                              |
| `"below-auto-threshold"`             | `backend: "auto"` chose the CPU: the output is too small for the GPU to pay off (see [the rule](#backend-1)).                                                                                                   |
| `"webgpu-unavailable"`               | No [`gpu`](#gpu) option and no `navigator.gpu`.                                                                                                                                                                 |
| `"no-adapter"`                       | No WebGPU adapter, or the device request failed.                                                                                                                                                                |
| `"unsupported-mapper"`               | A custom reverse pixel mapper, or a subclass of a built-in one.                                                                                                                                                 |
| `"unsupported-resampler"`            | A custom color resampler (both built-in ones, point and EWA with any filter, run on GPU).                                                                                                                       |
| `"unsupported-interpolation"`        | A value outside `InterpolationMethod` (every built-in method runs on GPU).                                                                                                                                      |
| `"unsupported-virtual-pixel-method"` | A value outside `VirtualPixelMethod` (every built-in method runs on GPU).                                                                                                                                       |
| `"unsupported-image"`                | An image that isn't 8-bit (quantum range other than 255).                                                                                                                                                       |
| `"image-too-large"`                  | Even one tile can't run: the source exceeds the device's buffer limit and the source region one output pixel reads still does (see [large images](#large-images-and-the-gpu-watchdog)).                         |
| `"mapper-too-large"`                 | The mapper's coefficients exceed the device's buffer limit, or one pixel would loop over more than about a million Shepards control points.                                                                     |
| `"ewa-too-heavy"`                    | An EWA ellipse covers more than 2³¹ source pixels: only next to a Perspective horizon of a source larger than about 11000 × 11000 pixels.                                                                       |
| `"device-lost"`                      | The device was lost during the run and no new one could take over: a device passed in the `gpu` option can't be replaced, or the retry on a new device failed too (see [device loss](#device-loss-and-errors)). |
| `"out-of-memory"`                    | The device ran out of memory, and again when retried with smaller tiles.                                                                                                                                        |
| `"gpu-error"`                        | A WebGPU validation or internal error: a Lens bug, please [report it](https://github.com/alxcube/lens/issues).                                                                                                  |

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

::: tip
The GPU backend supports EWA resampling and the point resampler, with every interpolation and virtual pixel method,
output scaling and any output viewport. Custom mappers and resamplers run on CPU, as does anything else the GPU doesn't
support; the result says why ([`fallbackReason`](#fallbackreason)). The [GPU backend guide](/guide/gpu) covers
setup in the browser and in Node.js, when the GPU pays off, and TypeScript settings.
:::

`"auto"` runs on the GPU when it pays off, and on CPU otherwise. Like `"gpu"`, it needs `registerGpuBackend()` and
falls back for the same reasons; in addition it runs small outputs on CPU, with
`fallbackReason: "below-auto-threshold"`. The output size (in pixels, after [output scaling](#outputscaling)) decides:

| Situation                                                                         | Point resampler | EWA resampler |
| --------------------------------------------------------------------------------- | --------------- | ------------- |
| The device and the shader are ready (an earlier distortion used them)             | ≥ 256 × 256     | ≥ 256 × 256   |
| The device must be requested or the shader compiled (first call, new combination) | ≥ 1024 × 1024   | ≥ 768 × 768   |
| The device is ready from [`prepareGpu()`](#preparegpu) (the shader may compile)   | ≥ 256 × 256     | ≥ 256 × 256   |

Warm, the GPU beats the CPU from about 64 × 64 output pixels on a laptop RTX 4070 and from 256 × 256 on software
adapters (SwiftShader, lavapipe). A first call costs the device request (70–100 ms on the RTX 4070, a few ms on
software adapters) and the shader compilation (5–35 ms; 20–130 ms for EWA), which a CPU run of Affine with the point
resampler takes about 1024 × 1024 pixels to exceed; EWA costs the CPU 2–14 times more per pixel. A device passed in the
[`gpu`](#gpu) option counts as ready once its shader is compiled, or once given to `prepareGpu()`. "auto" never requests a device for an output below
the thresholds. Without `registerGpuBackend()` the result says `"gpu-not-registered"`, as with `"gpu"`: an application
asking for "auto" most likely meant to register it, and the reason costs nothing to ignore.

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
| [`GridMapper`](/api/grid-mapper)                                  | yes | Both interpolations, node validity. One shader per interpolation for any table. Runs on CPU (`"mapper-too-large"`) only when the table exceeds the storage buffer limit.       |

A custom [reverse pixel mapper](/api/reverse-pixel-mapper), or a subclass of a built-in one, runs on CPU
(`fallbackReason: "unsupported-mapper"`): the GPU has no code for it. To run a custom mapping on the GPU, approximate
it with [`GridMapper.fromMapper()`](/guide/distortions/grid#from-another-mapper).

Both built-in [resamplers](#preferredresampler) run on the GPU:

| Resampler                  | GPU | Notes                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| -------------------------- | --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| EWA (`"ewa"`, the default) | yes | Every [filter](#filter): built-in, a preset or a custom `ResampleFilter`. The GPU uses the same 1024-entry weight lookup table as the CPU (the [`weightLookupTable`](#weightlookuptable) of the result), so a custom filter's `getWeight()` is called on CPU only. The 'too large ellipse' shortcuts (average color, interpolation) and the matte are as on CPU. Every mapper runs EWA on the GPU, with its partial derivatives in WGSL. |
| Point (`"point"`)          | yes | With every interpolation and virtual pixel method, see below.                                                                                                                                                                                                                                                                                                                                                                            |
| A custom `ColorResampler`  | no  | Runs on CPU (`"unsupported-resampler"`).                                                                                                                                                                                                                                                                                                                                                                                                 |

With EWA, one output pixel reads every source pixel under its ellipse: a strong scale-down, or the pixels next to a
Perspective horizon (whose ellipses span up to 16 times the source area), cost much more per pixel than the point
resampler, on CPU as on GPU. The GPU estimates every pixel's cost first, and computes the pixels reading more than 8192
source pixels cooperatively, a workgroup sharing each slice of the ellipse, so they run as fast as the rest: a
1024 × 1024 Perspective horizon with Edge virtual pixels takes 32 ms on a laptop RTX 4070 instead of 14 s on CPU (see
[large images](#large-images-and-the-gpu-watchdog)).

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
(about 0.01 % of the output). Output scaling and a fractional output viewport origin give the CPU's pixels: the GPU
renders the scaled-up output, which the image adapter scales down as on CPU, and resamples result pixel `(i, j)` at
viewport position `(x1 + i, y1 + j)`, as the CPU does.

#### Large images and the GPU watchdog

The GPU splits a distortion so that neither memory nor a single dispatch grows with the image:

- **Tiles.** The output is computed and read back in tiles of at most 64 MiB (4096 × 4096 pixels), and smaller where
  the device's storage buffer limit is lower. Tiles give exactly the pixels of an untiled run.
- **Source regions.** A source within the device's buffer limit is uploaded once. A larger one is uploaded per tile,
  only the region the tile reads: the GPU first finds the bounding box of the source pixels the tile reads (mapping,
  interpolation neighbourhood, EWA ellipse). With Edge or constant virtual pixels, reads outside the source come from
  its edge; with Tile, Mirror and their variants a tile reading outside the source needs the whole width or height
  (Random: the whole source). A tile whose region is still too large is split; if one output pixel's region is,
  the distortion runs on CPU with `"image-too-large"`.
- **Dispatches split by cost.** A device that runs one dispatch for too long is reset: after 2 s on Windows (TDR),
  and browsers may be stricter. The GPU estimates the cost of every row (for EWA, every pixel's ellipse; for
  Shepards, its control points) and submits dispatches of about 100 ms each, sized by the throughput it measured
  on the device in earlier dispatches. A device not measured yet is assumed to be half as fast as SwiftShader (a
  software adapter, slower than any integrated GPU), and the size grows at most four times per dispatch, so a weak GPU
  never gets a long first dispatch. Measured: 100–200 ms per dispatch on SwiftShader and lavapipe, where a 4096 × 4096
  EWA distortion took 3–6 s as one dispatch, for 5–10 % more total time.
- **Heavy pixels.** One GPU invocation computes one pixel, so an EWA pixel reading millions of source pixels would
  keep one dispatch busy alone. Pixels reading more than 8192 source pixels are computed by workgroups of 64
  invocations, each taking a slice of 32768 source pixels; slices of a pixel are added in a fixed order, so the
  result doesn't depend on tiles or dispatches. With Shepards, one invocation loops over every control point: more
  than about a million points run on CPU (`"mapper-too-large"`).

The abort signal is checked between dispatches, so an abort takes effect within about two dispatches.

#### Device loss and errors

A device can be lost during a run (a driver reset, another application, `device.destroy()`), or run out of memory.
The result is written only after the whole run succeeded, so it never mixes GPU and CPU pixels or holds a partial
result. After a device loss Lens forgets the device and its compiled shaders and retries once on a new device
requested from the same `GPU` object; a device passed in the [`gpu`](#gpu) option can't be replaced, so the
distortion runs on CPU with `"device-lost"`, as it does when the retry fails too. After running out of memory it
retries once with tiles a quarter of the size, then runs on CPU with `"out-of-memory"`. A validation error is a Lens
bug and would happen again: the distortion runs on CPU with `"gpu-error"` at once.

### gpu

- Type: `GPU | GPUDevice`
- Default value: `navigator.gpu`

The WebGPU entry point for `backend: "gpu"` and `"auto"`. A `GPU` object's device is requested once and cached
(until it is lost). In Node.js, pass
`create([])` of the [`webgpu`](https://www.npmjs.com/package/webgpu) package (Lens doesn't depend on it). TypeScript
users in Node.js may need `skipLibCheck`, see [TypeScript in Node.js](/guide/gpu#typescript-in-node-js).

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

## registerGpuBackend()

- Import: `import { registerGpuBackend } from "@alxcube/lens/gpu";`
- Type:

```ts
declare function registerGpuBackend(container?: ServiceContainer): void;
```

- Params:
  - `container?: ServiceContainer` - the service container to register the backend in. Defaults to the global one
    that `distort()` and `distortUnwrap()` use.

Registers the WebGPU backend, so that distortions with [`backend: "gpu"` or `"auto"`](#backend-1) run on the GPU
where they can. Call it once, before distorting; calling it again replaces the backend, and the devices and shaders
it has cached stay valid. It's exported, with [`prepareGpu()`](#preparegpu), from the `@alxcube/lens/gpu` subpath,
which keeps the GPU code out of CPU-only bundles. See the [GPU backend guide](/guide/gpu).

## prepareGpu()

- Import: `import { prepareGpu } from "@alxcube/lens/gpu";`
- Type:

```ts
declare function prepareGpu(
  options?: PrepareGpuOptions
): Promise<GpuFallbackReason | undefined>;

interface PrepareGpuOptions {
  gpu?: GPU | GPUDevice;
  container?: ServiceContainer;
  warmUp?: readonly PrepareGpuWarmUp[];
}

type PrepareGpuWarmUp =
  | {
      distortion: keyof ReversePixelMapperFactoriesPoolKeyMap; // a distortion name
      args: number[];
      options?: DistortionServiceOptions;
    }
  | { distortion: ReversePixelMapper; options?: DistortionServiceOptions };
```

- Params:
  - `options.gpu?: GPU | GPUDevice` - the WebGPU entry point, as the [`gpu`](#gpu) option (pass the same value to
    the distortions). Defaults to `navigator.gpu`.
  - `options.container?: ServiceContainer` - the container the backend is registered in. Defaults to the global one.
  - `options.warmUp?` - distortions whose shaders to compile now. Each runs once on the GPU on a 2 × 2 image;
    `backend`, `gpu` and `viewport` of its options are ignored.
- Returns: `undefined` when the GPU is ready, otherwise the [reason](#fallbackreason) distortions would run on CPU.

Prepares the GPU backend for a series of distortions: requests the device the backend will use (cached for later
distortions with the same `gpu` option) and, with `warmUp`, compiles shaders. Once prepared,
[`backend: "auto"`](#backend-1) counts the GPU as warm and runs outputs from 256 × 256 pixels on it from the first
distortion on, instead of only outputs large enough to pay for the device request (1024 × 1024, 768 × 768 with EWA).
A distortion whose shader isn't compiled yet still compiles it, once. After a device loss the next distortion
requests a new device, and `"auto"` counts that one as warm too (with a `GPU` object; a lost `GPUDevice` can't be
replaced).

Never throws for a missing GPU: it resolves with `"gpu-not-registered"` (no `registerGpuBackend()` for the
container), `"webgpu-unavailable"` or `"no-adapter"`, or with the `fallbackReason` of the first warm-up that can't run
on the GPU (such as `"unsupported-mapper"`). See [warming up](/guide/gpu#warming-up).
