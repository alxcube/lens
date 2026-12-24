# GPU Backend

[[toc]]

Lens can run a distortion on the GPU with [WebGPU](https://developer.mozilla.org/en-US/docs/Web/API/WebGPU_API)
compute shaders, in the browser and in Node.js. It's the same distortion: the same mapping, resampling, interpolation,
virtual pixels and viewport, computed for every output pixel at once instead of one pixel after another. The CPU
pipeline stays the default and is always there to fall back to.

The GPU backend runs every built-in distortion and the [`GridMapper`](/guide/distortions/grid) table of places,
with EWA resampling (any filter) or the point resampler, every interpolation and virtual pixel method, output scaling
(supersampling) and images of any size. Custom reverse pixel mappers and color resamplers run on CPU; to run a mapping
of your own on the GPU, approximate it with [`GridMapper.fromMapper()`](/guide/distortions/grid#from-another-mapper).

## When it pays off

The GPU has a fixed cost: the WebGPU device is requested once, each combination of settings compiles a shader once,
and every distortion uploads the source and reads back the result. Per pixel it is far faster, so it pays off for
larger images and for heavy resampling. Measured with Lens's bench tools (warm: device and shader ready; times in ms):

| Distortion, output size               | CPU    | RTX 4070 laptop GPU | lavapipe (software) | SwiftShader (software, Chrome) |
| ------------------------------------- | ------ | ------------------- | ------------------- | ------------------------------ |
| SRT 30°, point resampler, 256 × 256   | 11     | 1.1 (10×)           | 1.0 (11×)           | 4.4 (2.4×)                     |
| SRT 30°, point resampler, 1024 × 1024 | 200    | 7.5 (27×)           | 8.1 (23×)           | 38 (4.7×)                      |
| SRT 30°, point resampler, 4096 × 4096 | 3282   | 80 (41×)            | 101 (29×)           | 353 (9.2×)                     |
| Perspective, EWA, 1024 × 1024         | 546    | 9.4 (58×)           | 26 (21×)            | 190 (2.8×)                     |
| Perspective, EWA, 4096 × 4096         | 8650   | 102 (85×)           | 368 (23×)           | 2758 (3.0×)                    |
| Arc 360°, EWA, 4096 × 4096            | 15154  | 142 (107×)          | 614 (25×)           | 5731 (2.7×)                    |
| Perspective horizon, EWA, 1024 × 1024 | ~14000 | 32                  |                     |                                |

- Warm, a real GPU wins from about 64 × 64 output pixels; software adapters from about 256 × 256 (the CPU pipeline
  uses one thread, lavapipe all of them).
- At 4096 × 4096 most of the warm GPU time is moving 64 MiB to the GPU and back; the shader itself takes a few ms.
- The first distortion pays for the device (70–100 ms on the RTX 4070, a few ms on software adapters) and the shader
  (5–35 ms; 20–130 ms with EWA). A single cold call pays off from roughly 700 × 700 output pixels on the RTX 4070.
- SwiftShader, Chrome's software fallback when no GPU is usable, is only 2–9 times faster than the CPU, and next to a
  Perspective horizon not faster at all.

[`backend: "auto"`](#choosing-the-backend) uses these numbers to decide for you.

## Registering the backend

The GPU code ships in its own entry point, `@alxcube/lens/gpu`, so bundles that only use the CPU don't carry it.
Register the backend once, before distorting:

```ts
import { registerGpuBackend } from "@alxcube/lens/gpu";

registerGpuBackend();
```

`registerGpuBackend()` registers the backend in the global service container that `distort()` uses (pass a
container to register it elsewhere). Without it, `backend: "gpu"` and `"auto"` run on CPU with
`fallbackReason: "gpu-not-registered"`. The subpath's other export, [`prepareGpu()`](#warming-up), requests the
device ahead.

### Browser

In the browser Lens uses `navigator.gpu`:

```ts
import { Canvas, distort, VirtualPixelMethod } from "@alxcube/lens";
import { registerGpuBackend } from "@alxcube/lens/gpu";

registerGpuBackend();

const image = await Canvas.createFromUrl("photo.jpg");
const result = await distort(image, "Perspective", controlPoints, {
  backend: "gpu",
  virtualPixelMethod: VirtualPixelMethod.EDGE,
});
console.log(result.backend, result.fallbackReason); // "gpu", undefined
```

Without a bundler, load `dist/gpu.umd.cjs` after `dist/lens.umd.cjs`: it defines the global `lensGpu`
(`lensGpu.registerGpuBackend()`) and uses the global `lens`. The ES module `dist/gpu.js` imports `@alxcube/lens`, so an
import map (or a bundler) has to resolve that name to the same Lens module your page uses.

WebGPU needs a [secure context](https://developer.mozilla.org/en-US/docs/Web/Security/Secure_Contexts): HTTPS, or
`localhost` during development.

### Node.js

Node.js has no built-in WebGPU. Install the [`webgpu`](https://www.npmjs.com/package/webgpu) package (Google's Dawn;
Lens doesn't depend on it) and pass its `GPU` object in the `gpu` option:

```shell
npm i webgpu
```

```ts
import { distort } from "@alxcube/lens";
import { registerGpuBackend } from "@alxcube/lens/gpu";
import { create } from "webgpu";

registerGpuBackend();
const gpu = create([]);

// pixels: { width, height, data } with raw RGBA, e.g. from sharp or pngjs
const result = await distort(pixels, "Arc", [120], { backend: "gpu", gpu });
const { width, height, data } = result.image.getResource();
```

Create the `GPU` object once and reuse it: Lens requests its device on first use and keeps it (and the compiled
shaders) for later distortions. You can also pass a `GPUDevice` you already have.

Dawn uses Vulkan on Linux, Metal on macOS and Direct3D 12 on Windows. On a Linux machine without a GPU (CI, servers),
Mesa's software Vulkan driver lavapipe works: install `mesa-vulkan-drivers` and, if another Vulkan driver is installed
but unusable, select lavapipe with `VK_ICD_FILENAMES=/usr/share/vulkan/icd.d/lvp_icd.json`. Lens's own CI runs its GPU
tests that way.

### TypeScript in Node.js

The `gpu` option is typed with the WebGPU types of TypeScript's DOM library (`GPU`, `GPUDevice`). The `webgpu`
package brings its own copy of these types (`@webgpu/types`), which TypeScript doesn't accept next to the DOM
library's ("Subsequent property declarations must have the same type", TS2717 / TS6200), and which on the other hand
need DOM names (`EventInit`, `PredefinedColorSpace`) when the DOM library is left out. Both are errors in library
declaration files, not in your code: set `skipLibCheck`, with or without the DOM library:

```json
{
  "compilerOptions": {
    "skipLibCheck": true
  }
}
```

## Choosing the backend

The [`backend`](/api/distortion-api#backend-1) option takes three values:

- `"cpu"` (default): the JavaScript pipeline.
- `"gpu"`: the GPU whenever it can do the distortion, whatever the size.
- `"auto"`: the GPU where it pays off, the CPU otherwise. Smaller outputs run on CPU with
  `fallbackReason: "below-auto-threshold"`, without requesting a device.

The rule of `"auto"` looks at the output size in pixels (after output scaling) and at whether the GPU is ready:

| Situation                                                                         | Point resampler | EWA resampler |
| --------------------------------------------------------------------------------- | --------------- | ------------- |
| The device and the shader are ready (an earlier distortion used them)             | ≥ 256 × 256     | ≥ 256 × 256   |
| The device must be requested or the shader compiled (first call, new combination) | ≥ 1024 × 1024   | ≥ 768 × 768   |
| The device is ready from [`prepareGpu()`](#warming-up) (the shader may compile)   | ≥ 256 × 256     | ≥ 256 × 256   |

Everything else about `"auto"` is as with `"gpu"`, including the fallbacks below.

### Warming up

An application that runs many small distortions, such as map tiles of 256 × 256 or 512 × 512 pixels, never reaches
the cold thresholds, so `"auto"` would keep them on CPU although the GPU is many times faster warm. `prepareGpu()`
requests the device once, at startup, and tells `"auto"` to count it as warm:

```ts
import { prepareGpu, registerGpuBackend } from "@alxcube/lens/gpu";

registerGpuBackend();
const reason = await prepareGpu(); // { gpu } in Node.js, as for distort()
if (reason) {
  console.info(`distortions will run on CPU: ${reason}`);
}
```

It resolves with `undefined` when the GPU is ready, or with the reason distortions would run on CPU
(`"gpu-not-registered"`, `"webgpu-unavailable"`, `"no-adapter"`); it never throws for a missing GPU. After it,
`"auto"` runs outputs from 256 × 256 pixels on the GPU from the first distortion on. A distortion with settings whose
shader isn't compiled yet compiles it once (5–35 ms; 20–130 ms with EWA on the RTX 4070). To pay that at startup
too, list the distortions in `warmUp`: each runs once on a 2 × 2 image. The shader doesn't depend on the mapper's
coefficients, the image or the viewport, only on the distortion (for Polynomial its order, for `GridMapper` its
interpolation), the resampler and filter, the interpolation and the virtual pixel method:

```ts
await prepareGpu({
  warmUp: [
    { distortion: "SRT", args: [0], options: { preferredResampler: "point" } },
    {
      distortion: gridMapper,
      options: { virtualPixelMethod: VirtualPixelMethod.EDGE },
    },
  ],
});
```

A warm-up that can't run on the GPU resolves with its reason (for example `"unsupported-mapper"`). See
[`prepareGpu()`](/api/distortion-api#preparegpu).

## Did it run on the GPU?

A distortion never fails because of the GPU: whatever the GPU can't do runs on CPU, with the same result as
`backend: "cpu"`. The [result](/api/distortion-api#distortionresult-interface) says which backend ran and, if the
CPU took over, why:

```ts
const result = await distort(image, "Shepards", points, { backend: "auto" });
if (result.backend === "cpu" && result.fallbackReason) {
  console.info(`ran on CPU: ${result.fallbackReason}`);
}
```

- `result.backend`: `"gpu"` or `"cpu"`.
- `result.fallbackReason`: why a distortion with `backend: "gpu"` or `"auto"` ran on CPU, for example
  `"webgpu-unavailable"` (no `navigator.gpu` and no `gpu` option), `"no-adapter"`, `"unsupported-mapper"` (a custom
  mapper) or `"below-auto-threshold"`. Undefined when it ran on GPU, and with `backend: "cpu"`.

The full list, with when each reason comes, is in the [`fallbackReason` table](/api/distortion-api#fallbackreason).
The API reference also lists, under [`backend`](/api/distortion-api#backend-1), what the GPU supports per mapper,
resampler, interpolation and virtual pixel method.

## Precision

The GPU computes in 32-bit floats, the CPU in 64-bit ones. Lens prepares its coefficients so that 32 bits are
enough, and computes colors in the same 0–255 units with the same rounding as the CPU, so most results are identical
or one level apart:

- Bilinear, Catrom, Spline and Mesh interpolation, and EWA as composited: at most one level per channel from the CPU
  result.
- Nearest, Integer and the Average methods pick the same source pixels, except where a mapped coordinate lies within
  about 1e-5 of a pixel edge: there the GPU may pick the neighbouring pixel.
- Thresholds that 32-bit rounding can tip: a pixel right on a validity boundary, the edge of the Box filter, or EWA
  weights of opaque pixels cancelling out next to transparent areas (one pixel in tens of thousands).
- Next to a Perspective horizon, where source coordinates reach 10⁴ and more, a few pixels on the horizon line differ
  more.
- `Random` virtual pixels are uniformly random on both backends, but the GPU picks different pixels.

The [comparison with ImageMagick](/guide/what-is-lens#fidelity-to-imagemagick) runs on the GPU backend too
(`npm run compare -- --backend gpu`, in CI on lavapipe): all 134 cases run on the GPU and stay within the CPU's
tolerances, except a handful of cases with GPU-only, documented deviations: Nearest picks at exact pixel edges, the
windowless Sinc filters (whose weight sums are about a hundred times smaller than Lanczos's, which amplifies rounding)
and one Perspective horizon case. See the [API reference](/api/distortion-api#backend-1) for the details.

## Large images

The GPU splits a distortion so that neither memory nor a single dispatch grows with the image:

- The output is computed and read back in tiles of at most 64 MiB (4096 × 4096 pixels).
- A source beyond the device's buffer limit is uploaded per tile, only the region the tile reads.
- Work is submitted in dispatches of about 100 ms, sized by the device's measured speed, because operating systems
  reset a GPU that is busy with one dispatch for too long (2 s on Windows). The abort signal is checked between
  dispatches.
- EWA pixels that read thousands of source pixels (strong scale-down, Perspective horizons) are computed by a whole
  workgroup together.

Only extreme cases still run on CPU, each with its reason: a source region one output pixel needs that exceeds the
buffer limit (`"image-too-large"`), Shepards with about a million control points (`"mapper-too-large"`), an EWA
ellipse of more than 2³¹ source pixels (`"ewa-too-heavy"`). See
[large images and the GPU watchdog](/api/distortion-api#large-images-and-the-gpu-watchdog).

## Device loss and errors

A GPU device can be lost (a driver reset, the system reclaiming the GPU, `device.destroy()`) or run out of memory in
the middle of a distortion. Lens writes the result only after the whole run succeeded, so a result never mixes GPU and
CPU pixels. After a device loss it requests a new device from the same `GPU` object and retries once; after running
out of memory it retries once with smaller tiles. If that fails too, or the `gpu` option was a `GPUDevice` (which
can't be replaced), the distortion runs on CPU with `"device-lost"` or `"out-of-memory"`. A WebGPU validation error
is a Lens bug: the distortion runs on CPU with `"gpu-error"`; please
[report it](https://github.com/alxcube/lens/issues). See
[device loss and errors](/api/distortion-api#device-loss-and-errors).

## Browser support

The GPU backend needs WebGPU; the [browser versions Lens supports](/guide/getting-started#browser-support) for the CPU
pipeline don't change. WebGPU shipped in Chrome and Edge 113 on Windows, macOS and ChromeOS, Chrome 121 on Android,
Safari 26 and Firefox 141 (Windows first), and is still rolling out on other platforms; check the
[compatibility table on MDN](https://developer.mozilla.org/en-US/docs/Web/API/WebGPU_API#browser_compatibility) for
your targets. Where it's missing, or the browser offers no adapter (blocklisted drivers, some virtual machines),
`backend: "gpu"` and `"auto"` run on CPU with `"webgpu-unavailable"` or `"no-adapter"`, so the same code works
everywhere.

Headless Chrome needs `--enable-unsafe-webgpu` for WebGPU and then uses SwiftShader, a software adapter: useful for
tests, but slower than a real GPU.
