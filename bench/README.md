# GPU vs CPU benchmark

Affine (SRT rotation by 30°) with the point resampler, Bilinear interpolation
and Edge virtual pixels, output the size of the source (square). Not part of
`npm test` or CI.

```bash
npx tsx bench/node.ts [sizes...]                    # Node.js, Dawn (webgpu package), default adapter
VK_ICD_FILENAMES=/usr/share/vulkan/icd.d/lvp_icd.json npx tsx bench/node.ts   # Dawn on lavapipe (software)
npx vitest --run --config bench/vitest.config.bench.ts                       # headless Chrome, SwiftShader
LENS_BROWSER_GPU=hardware npx vitest --run --config bench/vitest.config.bench.ts   # headless Chrome, the machine's GPU
```

Columns (ms; best of 3 except the first call):

- **CPU**: `distort()` with `backend: "cpu"` (ImageDataAdapter).
- **GPU first call**: the first `distort()` with `backend: "gpu"` on a new GPU
  object: device request, pipeline compilation, run.
- **device**, **pipeline**: those two steps measured separately on another
  new GPU object.
- **GPU warm**: `distort()` with `backend: "gpu"` and cached device and
  pipeline: source upload, dispatch, readback, write to the adapter, plus
  buffer creation.
- **kernel**: the dispatch alone on resident buffers (`onSubmittedWorkDone`;
  in the browser the timer and that promise have a ~2.5 ms floor).
- **transfer**: upload and readback of the image bytes alone.

## Results (2026-12-21)

Machine: Intel Raptor Lake laptop (32 threads), NVIDIA GeForce RTX 4070
Laptop GPU (driver 580.196.07), Mesa 25.2.8, Node.js 24.21, Chrome 159.

### Node.js, Dawn: NVIDIA GeForce RTX 4070 Laptop GPU (Vulkan)

| size | CPU | GPU first call | device | pipeline | GPU warm | kernel | transfer | speed-up (warm) |
|---|---|---|---|---|---|---|---|---|
| 32² | 0.27 | 102 | 79 | 4.60 | 0.42 | 0.02 | 0.02 | 0.7× |
| 64² | 0.75 | 106 | 80 | 5.31 | 0.63 | 0.03 | 0.03 | 1.2× |
| 128² | 2.63 | 90 | 86 | 4.28 | 0.38 | 0.03 | 0.03 | 7.0× |
| 256² | 11 | 114 | 92 | 5.24 | 1.06 | 0.03 | 0.07 | 10.2× |
| 512² | 42 | 88 | 105 | 5.50 | 1.72 | 0.04 | 0.22 | 24.4× |
| 1024² | 200 | 96 | 84 | 5.20 | 7.47 | 0.15 | 0.89 | 26.8× |
| 4096² | 3282 | 182 | 82 | 5.05 | 80 | 0.91 | 40 | 40.9× |

### Node.js, Dawn: lavapipe (llvmpipe, LLVM 20.1.2, software Vulkan)

| size | CPU | GPU first call | device | pipeline | GPU warm | kernel | transfer | speed-up (warm) |
|---|---|---|---|---|---|---|---|---|
| 256² | 11 | 22 | 11 | 7.40 | 0.99 | 0.24 | 0.03 | 10.8× |
| 1024² | 183 | 32 | 12 | 7.94 | 8.05 | 2.13 | 0.55 | 22.8× |
| 4096² | 2953 | 157 | 9.39 | 11 | 101 | 28 | 10 | 29.2× |

### Headless Chrome 159: SwiftShader

| size | CPU | GPU first call | device | pipeline | GPU warm | kernel | transfer | speed-up (warm) |
|---|---|---|---|---|---|---|---|---|
| 256² | 11 | 55 | 1.90 | 33 | 4.40 | 2.70 | 2.90 | 2.4× |
| 1024² | 181 | 65 | 1.50 | 34 | 38 | 15 | 4.30 | 4.7× |
| 4096² | 3237 | 435 | 1.60 | 31 | 353 | 231 | 17 | 9.2× |

### Headless Chrome 159: NVIDIA (Lovelace, `LENS_BROWSER_GPU=hardware`)

| size | CPU | GPU first call | device | pipeline | GPU warm | kernel | transfer | speed-up (warm) |
|---|---|---|---|---|---|---|---|---|
| 256² | 11 | 101 | 68 | 2.20 | 1.60 | 2.50 | 2.90 | 6.6× |
| 1024² | 184 | 93 | 71 | 2.20 | 12 | 2.40 | 3.40 | 15.7× |
| 4096² | 3224 | 313 | 83 | 2.70 | 104 | 2.70 | 46 | 30.9× |

## Reading

- Warm, the GPU wins from ~64² output pixels on real hardware, and from 256²
  even on software adapters (lavapipe uses all CPU threads; the CPU path is
  single-threaded).
- At 4096² the warm GPU time is mostly moving 64 MiB each way (transfer
  40–50 ms of 80–104 ms on the RTX 4070); the kernel is ~1 ms. Heavier
  per-pixel work (EWA) will widen the gap.
- The first call costs the device request (~70–100 ms on the NVIDIA, ~2–12 ms
  on software adapters) and the pipeline (~2–35 ms). A single cold call pays
  off from ~700² output pixels on the NVIDIA.
- Affine + Bilinear is the cheapest per-pixel path, so these speed-ups are a
  lower bound for the other mappers and for EWA.
