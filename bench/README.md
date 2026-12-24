# GPU vs CPU benchmark

A distortion with the point resampler, Bilinear interpolation and Edge
virtual pixels, output the size of the source (square). Cases
(`BENCH_CASES`, comma-separated, default `affine`): `affine` (SRT rotation by
30°), `perspective` (control points), `polynomial` (order 3, 20 control
points), `shepards` (25 control points), and interpolation × virtual pixel
cases on SRT x0.6 rotated by 30° (virtual pixels around the source in view):
`catrom-tile`, `catrom-mirror`, `spline-tile`, `spline-mirror`, `mesh-tile`,
`mesh-mirror`. EWA cases (default filter RobidouxSharp, Edge): `ewa-affine-down` (SRT x0.25 about the origin,
output size/4), `ewa-lanczos-down` (the same with Lanczos), `ewa-affine` (SRT 30°), `ewa-perspective`,
`ewa-polynomial`, `ewa-arc` (Arc 360°, best fit) and `ewa-perspective-horizon` (horizon in view, the worst case;
heavy pixels are computed cooperatively). Not part of `npm test` or CI.

```bash
npx tsx bench/node.ts [sizes...]                    # Node.js, Dawn (webgpu package), default adapter
VK_ICD_FILENAMES=/usr/share/vulkan/icd.d/lvp_icd.json npx tsx bench/node.ts   # Dawn on lavapipe (software)
npx vitest --run --config bench/vitest.config.bench.ts                       # headless Chrome, SwiftShader (BENCH_SIZES=256,1024,4096)
LENS_BROWSER_GPU=hardware npx vitest --run --config bench/vitest.config.bench.ts   # headless Chrome, the machine's GPU
```

GPU vs CPU differences of the comparison spec cases (every built-in mapper):

```bash
npx tsx bench/measureGpuCases.ts [name filter]
```

GPU vs CPU differences of every interpolation × virtual pixel comparison case,
and the pipeline compilation time of every interpolation × virtual pixel
combination:

```bash
npx tsx bench/measureGpuSampling.ts [name filter]
npx tsx bench/pipelineCompile.ts [point|ewa]
```

GPU vs CPU differences of the EWA comparison cases (every mapper, every filter of the matrix, virtual pixels):

```bash
npx tsx bench/measureGpuEwa.ts [name filter]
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

## Results (2026-12-21): Affine

Machine: Intel Raptor Lake laptop (32 threads), NVIDIA GeForce RTX 4070
Laptop GPU (driver 580.196.07), Mesa 25.2.8, Node.js 24.21, Chrome 159.

### Node.js, Dawn: NVIDIA GeForce RTX 4070 Laptop GPU (Vulkan)

| size  | CPU  | GPU first call | device | pipeline | GPU warm | kernel | transfer | speed-up (warm) |
| ----- | ---- | -------------- | ------ | -------- | -------- | ------ | -------- | --------------- |
| 32²   | 0.27 | 102            | 79     | 4.60     | 0.42     | 0.02   | 0.02     | 0.7×            |
| 64²   | 0.75 | 106            | 80     | 5.31     | 0.63     | 0.03   | 0.03     | 1.2×            |
| 128²  | 2.63 | 90             | 86     | 4.28     | 0.38     | 0.03   | 0.03     | 7.0×            |
| 256²  | 11   | 114            | 92     | 5.24     | 1.06     | 0.03   | 0.07     | 10.2×           |
| 512²  | 42   | 88             | 105    | 5.50     | 1.72     | 0.04   | 0.22     | 24.4×           |
| 1024² | 200  | 96             | 84     | 5.20     | 7.47     | 0.15   | 0.89     | 26.8×           |
| 4096² | 3282 | 182            | 82     | 5.05     | 80       | 0.91   | 40       | 40.9×           |

### Node.js, Dawn: lavapipe (llvmpipe, LLVM 20.1.2, software Vulkan)

| size  | CPU  | GPU first call | device | pipeline | GPU warm | kernel | transfer | speed-up (warm) |
| ----- | ---- | -------------- | ------ | -------- | -------- | ------ | -------- | --------------- |
| 256²  | 11   | 22             | 11     | 7.40     | 0.99     | 0.24   | 0.03     | 10.8×           |
| 1024² | 183  | 32             | 12     | 7.94     | 8.05     | 2.13   | 0.55     | 22.8×           |
| 4096² | 2953 | 157            | 9.39   | 11       | 101      | 28     | 10       | 29.2×           |

### Headless Chrome 159: SwiftShader

| size  | CPU  | GPU first call | device | pipeline | GPU warm | kernel | transfer | speed-up (warm) |
| ----- | ---- | -------------- | ------ | -------- | -------- | ------ | -------- | --------------- |
| 256²  | 11   | 55             | 1.90   | 33       | 4.40     | 2.70   | 2.90     | 2.4×            |
| 1024² | 181  | 65             | 1.50   | 34       | 38       | 15     | 4.30     | 4.7×            |
| 4096² | 3237 | 435            | 1.60   | 31       | 353      | 231    | 17       | 9.2×            |

### Headless Chrome 159: NVIDIA (Lovelace, `LENS_BROWSER_GPU=hardware`)

| size  | CPU  | GPU first call | device | pipeline | GPU warm | kernel | transfer | speed-up (warm) |
| ----- | ---- | -------------- | ------ | -------- | -------- | ------ | -------- | --------------- |
| 256²  | 11   | 101            | 68     | 2.20     | 1.60     | 2.50   | 2.90     | 6.6×            |
| 1024² | 184  | 93             | 71     | 2.20     | 12       | 2.40   | 3.40     | 15.7×           |
| 4096² | 3224 | 313            | 83     | 2.70     | 104      | 2.70   | 46       | 30.9×           |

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

## Results (2026-12-21): heavier mappers

Same machine. `BENCH_CASES=perspective,polynomial,shepards`, sizes 1024 and 4096. The kernel grows with the mapper's work (Shepards loops over its control
points per pixel); on a hardware GPU it stays far below the transfer time.

### Node.js, Dawn: NVIDIA GeForce RTX 4070 Laptop GPU (Vulkan)

NVIDIA — Perspective

| size  | CPU  | GPU first call | device | pipeline | GPU warm | kernel | transfer | speed-up (warm) |
| ----- | ---- | -------------- | ------ | -------- | -------- | ------ | -------- | --------------- |
| 1024² | 193  | 121            | 97     | 8.01     | 9.98     | 0.16   | 2.78     | 19.3×           |
| 4096² | 3038 | 241            | 92     | 32       | 99       | 0.99   | 60       | 30.8×           |

NVIDIA — Polynomial order 3

| size  | CPU  | GPU first call | device | pipeline | GPU warm | kernel | transfer | speed-up (warm) |
| ----- | ---- | -------------- | ------ | -------- | -------- | ------ | -------- | --------------- |
| 1024² | 271  | 106            | 90     | 8.82     | 9.60     | 0.16   | 2.00     | 28.2×           |
| 4096² | 4385 | 214            | 112    | 32       | 101      | 0.77   | 59       | 43.6×           |

NVIDIA — Shepards, 25 points

| size  | CPU  | GPU first call | device | pipeline | GPU warm | kernel | transfer | speed-up (warm) |
| ----- | ---- | -------------- | ------ | -------- | -------- | ------ | -------- | --------------- |
| 1024² | 273  | 129            | 96     | 5.65     | 9.95     | 0.31   | 3.41     | 27.5×           |
| 4096² | 4419 | 222            | 93     | 34       | 99       | 2.56   | 59       | 44.8×           |

### Node.js, Dawn: lavapipe

lavapipe — Perspective

| size  | CPU  | GPU first call | device | pipeline | GPU warm | kernel | transfer | speed-up (warm) |
| ----- | ---- | -------------- | ------ | -------- | -------- | ------ | -------- | --------------- |
| 1024² | 187  | 37             | 11     | 13       | 8.93     | 2.30   | 0.73     | 21.0×           |
| 4096² | 3053 | 184            | 12     | 36       | 113      | 30     | 7.92     | 26.9×           |

lavapipe — Polynomial order 3

| size  | CPU  | GPU first call | device | pipeline | GPU warm | kernel | transfer | speed-up (warm) |
| ----- | ---- | -------------- | ------ | -------- | -------- | ------ | -------- | --------------- |
| 1024² | 272  | 40             | 12     | 10       | 8.75     | 2.60   | 0.71     | 31.1×           |
| 4096² | 4485 | 186            | 9.92   | 36       | 108      | 36     | 10       | 41.5×           |

lavapipe — Shepards, 25 points

| size  | CPU  | GPU first call | device | pipeline | GPU warm | kernel | transfer | speed-up (warm) |
| ----- | ---- | -------------- | ------ | -------- | -------- | ------ | -------- | --------------- |
| 1024² | 273  | 40             | 11     | 11       | 17       | 14     | 0.78     | 16.0×           |
| 4096² | 4450 | 359            | 12     | 45       | 258      | 179    | 8.23     | 17.2×           |

### Headless Chrome 159: SwiftShader

SwiftShader — Perspective

| size  | CPU  | GPU first call | device | pipeline | GPU warm | kernel | transfer | speed-up (warm) |
| ----- | ---- | -------------- | ------ | -------- | -------- | ------ | -------- | --------------- |
| 1024² | 188  | 94             | 1.60   | 40       | 36       | 18     | 4.10     | 5.3×            |
| 4096² | 3191 | 473            | 2.10   | 61       | 378      | 260    | 17       | 8.4×            |

SwiftShader — Polynomial order 3

| size  | CPU  | GPU first call | device | pipeline | GPU warm | kernel | transfer | speed-up (warm) |
| ----- | ---- | -------------- | ------ | -------- | -------- | ------ | -------- | --------------- |
| 1024² | 235  | 75             | 1.80   | 41       | 28       | 18     | 3.40     | 8.5×            |
| 4096² | 4034 | 454            | 1.40   | 65       | 388      | 275    | 17       | 10.4×           |

SwiftShader — Shepards, 25 points

| size  | CPU  | GPU first call | device | pipeline | GPU warm | kernel | transfer | speed-up (warm) |
| ----- | ---- | -------------- | ------ | -------- | -------- | ------ | -------- | --------------- |
| 1024² | 259  | 108            | 1.80   | 36       | 66       | 58     | 4.40     | 3.9×            |
| 4096² | 4440 | 1035           | 2.40   | 60       | 962      | 841    | 22       | 4.6×            |

## Results (2026-12-21): interpolation and virtual pixels

Same machine. `BENCH_CASES=catrom-tile,catrom-mirror,spline-tile,spline-mirror,mesh-tile,mesh-mirror`, sizes 1024
and 4096. The 4x4 bicubic methods read 16 pixels per output pixel, so in Node.js the CPU takes ~2.7× the Affine +
Bilinear time and the GPU kernel grows too; on the RTX 4070 the warm GPU time is still mostly the transfer, so the
speed-up is three to four times the Affine + Bilinear one. Chrome's CPU path runs Mesh about 2.8× faster than Node.js
does (same code), hence the lower Mesh speed-up on SwiftShader.

### Node.js, Dawn: NVIDIA GeForce RTX 4070 Laptop GPU (Vulkan)

NVIDIA — Catrom + Tile

| size  | CPU  | GPU first call | device | pipeline | GPU warm | kernel | transfer | speed-up (warm) |
| ----- | ---- | -------------- | ------ | -------- | -------- | ------ | -------- | --------------- |
| 1024² | 551  | 126            | 116    | 7.94     | 7.11     | 0.41   | 1.48     | 77.5×           |
| 4096² | 9039 | 233            | 101    | 32       | 105      | 4.67   | 58       | 86.4×           |

NVIDIA — Catrom + Mirror

| size  | CPU  | GPU first call | device | pipeline | GPU warm | kernel | transfer | speed-up (warm) |
| ----- | ---- | -------------- | ------ | -------- | -------- | ------ | -------- | --------------- |
| 1024² | 553  | 111            | 95     | 8.12     | 6.24     | 0.89   | 2.47     | 88.6×           |
| 4096² | 9284 | 251            | 99     | 33       | 101      | 3.34   | 41       | 91.9×           |

NVIDIA — Spline + Tile

| size  | CPU  | GPU first call | device | pipeline | GPU warm | kernel | transfer | speed-up (warm) |
| ----- | ---- | -------------- | ------ | -------- | -------- | ------ | -------- | --------------- |
| 1024² | 520  | 100            | 84     | 13       | 8.52     | 0.30   | 0.99     | 61.1×           |
| 4096² | 9054 | 203            | 89     | 33       | 81       | 4.02   | 39       | 111.8×          |

NVIDIA — Spline + Mirror

| size  | CPU  | GPU first call | device | pipeline | GPU warm | kernel | transfer | speed-up (warm) |
| ----- | ---- | -------------- | ------ | -------- | -------- | ------ | -------- | --------------- |
| 1024² | 565  | 106            | 85     | 9.55     | 5.98     | 0.25   | 0.99     | 94.5×           |
| 4096² | 9204 | 201            | 86     | 33       | 84       | 3.61   | 43       | 109.2×          |

NVIDIA — Mesh + Tile

| size  | CPU   | GPU first call | device | pipeline | GPU warm | kernel | transfer | speed-up (warm) |
| ----- | ----- | -------------- | ------ | -------- | -------- | ------ | -------- | --------------- |
| 1024² | 668   | 120            | 93     | 8.43     | 7.32     | 0.13   | 1.01     | 91.2×           |
| 4096² | 10979 | 217            | 101    | 34       | 85       | 2.12   | 39       | 129.6×          |

NVIDIA — Mesh + Mirror

| size  | CPU   | GPU first call | device | pipeline | GPU warm | kernel | transfer | speed-up (warm) |
| ----- | ----- | -------------- | ------ | -------- | -------- | ------ | -------- | --------------- |
| 1024² | 684   | 105            | 92     | 11       | 7.97     | 0.20   | 1.02     | 85.8×           |
| 4096² | 11084 | 218            | 91     | 34       | 94       | 2.06   | 49       | 117.3×          |

### Node.js, Dawn: lavapipe

lavapipe — Catrom + Tile

| size  | CPU  | GPU first call | device | pipeline | GPU warm | kernel | transfer | speed-up (warm) |
| ----- | ---- | -------------- | ------ | -------- | -------- | ------ | -------- | --------------- |
| 1024² | 529  | 45             | 12     | 10       | 17       | 9.52   | 0.59     | 32.0×           |
| 4096² | 8584 | 295            | 11     | 36       | 246      | 151    | 8.11     | 35.0×           |

lavapipe — Catrom + Mirror

| size  | CPU  | GPU first call | device | pipeline | GPU warm | kernel | transfer | speed-up (warm) |
| ----- | ---- | -------------- | ------ | -------- | -------- | ------ | -------- | --------------- |
| 1024² | 561  | 44             | 9.83   | 13       | 17       | 12     | 0.60     | 33.8×           |
| 4096² | 8956 | 310            | 10     | 37       | 220      | 150    | 11       | 40.7×           |

lavapipe — Spline + Tile

| size  | CPU  | GPU first call | device | pipeline | GPU warm | kernel | transfer | speed-up (warm) |
| ----- | ---- | -------------- | ------ | -------- | -------- | ------ | -------- | --------------- |
| 1024² | 550  | 39             | 9.77   | 13       | 17       | 11     | 0.54     | 33.0×           |
| 4096² | 8966 | 279            | 8.25   | 45       | 221      | 152    | 11       | 40.6×           |

lavapipe — Spline + Mirror

| size  | CPU  | GPU first call | device | pipeline | GPU warm | kernel | transfer | speed-up (warm) |
| ----- | ---- | -------------- | ------ | -------- | -------- | ------ | -------- | --------------- |
| 1024² | 558  | 43             | 9.59   | 13       | 15       | 11     | 0.53     | 36.2×           |
| 4096² | 9367 | 291            | 8.86   | 38       | 228      | 156    | 11       | 41.1×           |

lavapipe — Mesh + Tile

| size  | CPU   | GPU first call | device | pipeline | GPU warm | kernel | transfer | speed-up (warm) |
| ----- | ----- | -------------- | ------ | -------- | -------- | ------ | -------- | --------------- |
| 1024² | 815   | 45             | 9.55   | 14       | 11       | 4.69   | 0.60     | 71.7×           |
| 4096² | 13299 | 245            | 11     | 46       | 148      | 69     | 10       | 89.8×           |

lavapipe — Mesh + Mirror

| size  | CPU   | GPU first call | device | pipeline | GPU warm | kernel | transfer | speed-up (warm) |
| ----- | ----- | -------------- | ------ | -------- | -------- | ------ | -------- | --------------- |
| 1024² | 688   | 36             | 10     | 15       | 12       | 4.65   | 0.73     | 58.9×           |
| 4096² | 11193 | 261            | 9.22   | 47       | 153      | 68     | 11       | 73.0×           |

### Headless Chrome 159: SwiftShader

SwiftShader — Catrom + Tile

| size  | CPU  | GPU first call | device | pipeline | GPU warm | kernel | transfer | speed-up (warm) |
| ----- | ---- | -------------- | ------ | -------- | -------- | ------ | -------- | --------------- |
| 1024² | 526  | 140            | 1.90   | 29       | 86       | 78     | 3.40     | 6.1×            |
| 4096² | 8916 | 1327           | 2.30   | 53       | 1220     | 1088   | 18       | 7.3×            |

SwiftShader — Catrom + Mirror

| size  | CPU  | GPU first call | device | pipeline | GPU warm | kernel | transfer | speed-up (warm) |
| ----- | ---- | -------------- | ------ | -------- | -------- | ------ | -------- | --------------- |
| 1024² | 551  | 132            | 1.40   | 30       | 99       | 86     | 3.40     | 5.6×            |
| 4096² | 9301 | 1422           | 2.00   | 53       | 1347     | 1219   | 18       | 6.9×            |

SwiftShader — Spline + Tile

| size  | CPU  | GPU first call | device | pipeline | GPU warm | kernel | transfer | speed-up (warm) |
| ----- | ---- | -------------- | ------ | -------- | -------- | ------ | -------- | --------------- |
| 1024² | 546  | 127            | 2.00   | 29       | 87       | 80     | 4.50     | 6.3×            |
| 4096² | 8847 | 1313           | 2.20   | 54       | 1195     | 1143   | 18       | 7.4×            |

SwiftShader — Spline + Mirror

| size  | CPU  | GPU first call | device | pipeline | GPU warm | kernel | transfer | speed-up (warm) |
| ----- | ---- | -------------- | ------ | -------- | -------- | ------ | -------- | --------------- |
| 1024² | 545  | 136            | 1.90   | 30       | 97       | 87     | 3.20     | 5.6×            |
| 4096² | 9272 | 1413           | 1.90   | 56       | 1341     | 1222   | 17       | 6.9×            |

SwiftShader — Mesh + Tile

| size  | CPU  | GPU first call | device | pipeline | GPU warm | kernel | transfer | speed-up (warm) |
| ----- | ---- | -------------- | ------ | -------- | -------- | ------ | -------- | --------------- |
| 1024² | 242  | 108            | 2.10   | 64       | 42       | 26     | 3.50     | 5.8×            |
| 4096² | 4314 | 628            | 2.00   | 85       | 530      | 409    | 18       | 8.1×            |

SwiftShader — Mesh + Mirror

| size  | CPU  | GPU first call | device | pipeline | GPU warm | kernel | transfer | speed-up (warm) |
| ----- | ---- | -------------- | ------ | -------- | -------- | ------ | -------- | --------------- |
| 1024² | 239  | 109            | 2.20   | 65       | 41       | 28     | 4.50     | 5.8×            |
| 4096² | 4292 | 674            | 2.00   | 89       | 573      | 445    | 17       | 7.5×            |

### Pipeline compilation

`bench/pipelineCompile.ts`: each of the 143 interpolation × virtual pixel combinations (Affine mapper) compiled once
on one device (ms). Pipelines are compiled on first use of a combination and cached per device, so an application
pays this once per combination it uses. NVIDIA's driver also keeps an on-disk shader cache; these are warm-cache
numbers there.

| adapter  | min | median | max | mean |
| -------- | --- | ------ | --- | ---- |
| RTX 4070 | 2.7 | 4.3    | 36  | 5.0  |
| lavapipe | 3.1 | 7.5    | 46  | 8.0  |

## Results (2026-12-21): EWA

Same machine. `BENCH_CASES=ewa-affine-down,ewa-perspective,ewa-polynomial,ewa-arc` (and `ewa-affine`,
`ewa-lanczos-down` on the NVIDIA), sizes 1024 (best of 3) and 4096 (one run); the horizon case at 256 and 512.
**GPU warm** includes the cost estimate pass of mappers whose partial derivatives vary (Perspective, Polynomial,
Arc, horizon: two small dispatches and a readback of 8 bytes per output row, ~3 ms on the NVIDIA); **kernel** is the
main dispatch alone, i.e. the time of one dispatch.

| case (NVIDIA RTX 4070, Dawn)     | size  | CPU   | GPU first call | GPU warm | kernel | transfer | speed-up (warm) |
| -------------------------------- | ----- | ----- | -------------- | -------- | ------ | -------- | --------------- |
| Affine scale-down x0.25          | 1024² | 181   | 121            | 5.19     | 0.66   | 0.54     | 34.8×           |
| Affine scale-down x0.25          | 4096² | 2942  | 226            | 51       | 9.15   | 43       | 57.3×           |
| Affine scale-down x0.25, Lanczos | 1024² | 577   | 128            | 5.42     | 0.49   | 0.60     | 106.5×          |
| Affine scale-down x0.25, Lanczos | 4096² | 9295  | 155            | 45       | 6.84   | 38       | 205.4×          |
| Affine (SRT 30°)                 | 1024² | 392   | 103            | 8.64     | 0.48   | 0.94     | 45.3×           |
| Affine (SRT 30°)                 | 4096² | 6294  | 209            | 86       | 3.55   | 45       | 73.3×           |
| Perspective                      | 1024² | 546   | 136            | 9.41     | 0.33   | 1.09     | 58.0×           |
| Perspective                      | 4096² | 8650  | 190            | 102      | 5.38   | 43       | 84.5×           |
| Polynomial order 3               | 1024² | 653   | 114            | 7.71     | 0.34   | 1.10     | 84.6×           |
| Polynomial order 3               | 4096² | 10129 | 194            | 96       | 5.33   | 45       | 105.2×          |
| Arc 360°                         | 1024² | 934   | 123            | 13       | 0.88   | 1.28     | 74.3×           |
| Arc 360°                         | 4096² | 15154 | 247            | 142      | 7.34   | 46       | 106.6×          |
| Perspective, horizon (Edge)      | 256²  | 431   | 221            | 92       | 91     | 0.48     | 4.7×            |
| Perspective, horizon (Edge)      | 512²  | 3080  | 663            | 535      | 532    | 0.25     | 5.8×            |

| case (lavapipe, Dawn)       | size  | CPU   | GPU first call | GPU warm | kernel | transfer | speed-up (warm) |
| --------------------------- | ----- | ----- | -------------- | -------- | ------ | -------- | --------------- |
| Affine scale-down x0.25     | 1024² | 179   | 226            | 11       | 8.61   | 0.25     | 15.6×           |
| Affine scale-down x0.25     | 4096² | 2887  | 265            | 211      | 129    | 7.63     | 13.7×           |
| Perspective                 | 1024² | 546   | 81             | 26       | 17     | 0.52     | 20.9×           |
| Perspective                 | 4096² | 8624  | 444            | 368      | 244    | 80       | 23.4×           |
| Polynomial order 3          | 1024² | 642   | 246            | 25       | 19     | 0.59     | 26.0×           |
| Polynomial order 3          | 4096² | 10145 | 425            | 415      | 263    | 55       | 24.5×           |
| Arc 360°                    | 1024² | 938   | 259            | 37       | 23     | 1.02     | 25.7×           |
| Arc 360°                    | 4096² | 15047 | 692            | 614      | 393    | 57       | 24.5×           |
| Perspective, horizon (Edge) | 256²  | 462   | 186            | 131      | 127    | 0.51     | 3.5×            |
| Perspective, horizon (Edge) | 512²  | 3250  | 1142           | 1108     | 1166   | 22       | 2.9×            |

| case (headless Chrome 159, SwiftShader) | size  | CPU   | GPU first call | GPU warm | kernel | transfer | speed-up (warm) |
| --------------------------------------- | ----- | ----- | -------------- | -------- | ------ | -------- | --------------- |
| Affine scale-down x0.25                 | 1024² | 161   | 242            | 76       | 67     | 3.30     | 2.1×            |
| Affine scale-down x0.25                 | 4096² | 2786  | 1224           | 1042     | 1009   | 11       | 2.7×            |
| Perspective                             | 1024² | 525   | 362            | 190      | 164    | 3.30     | 2.8×            |
| Perspective                             | 4096² | 8362  | 3021           | 2758     | 2425   | 21       | 3.0×            |
| Polynomial order 3                      | 1024² | 606   | 396            | 195      | 166    | 4.00     | 3.1×            |
| Polynomial order 3                      | 4096² | 9594  | 2876           | 2660     | 2323   | 20       | 3.6×            |
| Arc 360°                                | 1024² | 966   | 560            | 366      | 326    | 4.40     | 2.6×            |
| Arc 360°                                | 4096² | 15420 | 5948           | 5731     | 5176   | 23       | 2.7×            |
| Perspective, horizon (Edge)             | 256²  | 358   | 624            | 421      | 414    | 0.60     | 0.9×            |
| Perspective, horizon (Edge)             | 512²  | 2346  | 2784           | 2631     | 2615   | 3.40     | 0.9×            |

Pipeline compilation of an EWA combination (`npx tsx bench/pipelineCompile.ts ewa`) compiles three entry points
(the distortion and the two cost passes): median 70 ms, max 133 ms over the 143 interpolation × virtual
pixel combinations on the NVIDIA (point: median 4.3 ms), median 21 ms, max 53 ms on lavapipe. It is paid once per
combination and device (cached); it shows in **GPU first call** above.

### Reading

- EWA widens the gap, as expected: on the NVIDIA 35–107× at 1024² and 57–205× at 4096² (point resampler: 27–44×).
  Every 4096² EWA kernel is under 10 ms there; the warm time is mostly the 64 MiB transfer. lavapipe: 14–26×.
  SwiftShader: 2–4×.
- Worst cases are not about throughput but about one invocation: next to a Perspective horizon with Edge virtual
  pixels, an ellipse covers up to 16 × the source area, and one invocation scans it alone (about 11 M samples/s on
  the NVIDIA, 22 M/s on lavapipe). Unguarded, the 1024² horizon took 1.7 s in one dispatch on the NVIDIA (the CPU
  11 s), near the 2 s Windows watchdog; splitting the output into row bands made it slower (5.2 s), as the heavy
  pixels then run one band after another. Session 3 guarded it (an ellipse of more than 2²² samples ran on CPU);
  session 4 replaced the guard with the cooperative scan, see below.
- Software adapters are throughput-bound: a single 4096² EWA dispatch takes 0.1–0.4 s on lavapipe and 1–5 s on
  SwiftShader (Arc 5.2 s). Chrome didn't abort them, but tiled dispatches (session 4) should cap a dispatch's time.

## Results (2026-12-21): tiles, split dispatches, cooperative EWA (session 4)

`bench/split.ts` (Node.js) and `bench/split.bench-browser.ts` (headless Chrome), groups `horizon`,
`heavy-threshold`, `horizon-single`, `tiles`, `split` (`bench/gpuSplit.ts`):

```bash
npx tsx bench/split.ts [groups...]
VK_ICD_FILENAMES=/usr/share/vulkan/icd.d/lvp_icd.json npx tsx bench/split.ts horizon tiles split
BENCH_GROUPS=horizon,split npx vitest --run --config bench/vitest.config.bench.ts bench/split.bench-browser.ts
```

Same machine. Columns: **GPU warm** (ms, best of 2 after a warm-up run that also measures the device's throughput),
the run's **tiles**, **dispatches**, **longest dispatch** (ms, from its submission or the previous dispatch's end to its
completion), the **heavy pixels** computed cooperatively (and their slices), and the **throughput** in estimated
samples per ms of dispatch time. Run limits are lowered per variant through the internal `registerGpuBackend()`
option `limits` (as the specs do).

### Heavy EWA pixels: Perspective horizon, Edge (RobidouxSharp)

Before: one invocation per pixel, ellipses of up to 16 × the source area. The 1024² case ran on CPU
(`"ewa-too-heavy"`); unguarded it was one 2 s dispatch on the NVIDIA (`horizon-single`: 0.68 s at 512², 1.97 s at
1024²; lavapipe 1.2 s and 5.6 s). Now pixels reading more than 8192 samples are computed by a workgroup of 64
invocations per 32768-sample slice.

| adapter     | size  | CPU   | GPU warm | dispatches | longest dispatch | heavy pixels (slices) | speed-up |
| ----------- | ----- | ----- | -------- | ---------- | ---------------- | --------------------- | -------- |
| RTX 4070    | 256²  | 477   | 7.49     | 5          | 3.14             | 254 (743)             | 64×      |
| RTX 4070    | 512²  | 3275  | 15       | 5          | 5.76             | 831 (5083)            | 218×     |
| RTX 4070    | 1024² | 14093 | 32–67    | 5          | 17–45            | 3100 (23348)          | 210–440× |
| RTX 4070    | 2048² | –     | 104–126  | 10         | 19               | 11831 (159965)        |          |
| lavapipe    | 256²  | 471   | 27       | 5          | 13               | 254 (743)             | 17×      |
| lavapipe    | 512²  | 3225  | 137      | 6          | 61               | 831 (5083)            | 24×      |
| lavapipe    | 1024² | 13715 | 619      | 10         | 134              | 3100 (23348)          | 22×      |
| lavapipe    | 2048² | –     | 3909     | 43         | 142              | 11831 (159965)        |          |
| SwiftShader | 256²  | 360   | 209      | 6          | 129              | 254 (743)             | 1.7×     |
| SwiftShader | 512²  | 2383  | 1030     | 13         | 173              | 831 (5083)            | 2.3×     |
| SwiftShader | 1024² | 10636 | 4499     | 48         | 172              | 3100 (23348)          | 2.4×     |
| SwiftShader | 2048² | –     | 30120    | 302        | 209              | 11831 (159965)        |          |

The 1024² RTX 4070 time varies between runs (32 ms in the `heavy-threshold` run, 67 ms in the `horizon` run).

Heavy threshold (`heavy-threshold`, GPU warm in ms; light pixels next to the horizon diverge within a workgroup,
which takes as long as its slowest pixel, so a lower threshold also helps the main pass):

| threshold (samples) | RTX 4070 1024² | RTX 4070 2048² | lavapipe 1024² | lavapipe 2048² |
| ------------------- | -------------- | -------------- | -------------- | -------------- |
| 2048                | 33             | 118            | 674            | 3919           |
| 8192 (chosen)       | 32             | 104            | 608            | 3747           |
| 32768               | 32             | 117            | 629            | 3748           |
| 65536               | 33             | 127            | 705            | 4519           |

### Tiles and source regions

The default tile is 64 MiB (4096²). Arc 360° with best fit is larger than 4096², hence 2 tiles. "32 MiB buffer
limit" makes the 64 MiB source too large for one buffer: each tile then runs the footprint pass and uploads the source
region it reads. Tiled output equals untiled output exactly (specs).

| variant                                     | RTX 4070 | tiles | dispatches | lavapipe | tiles | dispatches |
| ------------------------------------------- | -------- | ----- | ---------- | -------- | ----- | ---------- |
| Affine 4096², one tile                      | 88       | 1     | 1          | 114      | 1     | 1          |
| Affine 4096², 16 MiB tiles                  | 105      | 4     | 4          | 126      | 4     | 4          |
| Affine 4096², 4 MiB tiles                   | 102      | 16    | 16         | 117      | 16    | 16         |
| Affine 4096², 32 MiB buffer limit (regions) | 161      | 4     | 10         | 285      | 4     | 10         |
| EWA Arc 4096²                               | 180      | 2     | 8          | 653      | 2     | 11         |
| EWA Arc 4096², 32 MiB buffer limit          | 254      | 8     | 40         | 974      | 8     | 41         |

Tiles cost 15–20 % at 4096² on the RTX 4070 (the readbacks don't overlap the next tile's work, and the tiles are
copied into one result), 3–10 % on lavapipe. Session 3 ran Arc 4096² in one tile in 142 ms (NVIDIA).

### Dispatches split by cost

Each pass is split into dispatches of about 100 ms (`TARGET_DISPATCH_MS`) by the device's measured throughput;
"one dispatch" disables the split (internal limit `dispatchCost`).

| variant                      | adapter     | split: GPU warm | longest dispatch | one dispatch: GPU warm | longest dispatch |
| ---------------------------- | ----------- | --------------- | ---------------- | ---------------------- | ---------------- |
| EWA Arc 4096²                | RTX 4070    | 186             | 18               | 185                    | 19               |
| EWA Arc 4096²                | lavapipe    | 660             | 108              | 648                    | 272              |
| EWA Arc 4096²                | SwiftShader | 6511            | 157              | 5915                   | 3065             |
| EWA Perspective 4096²        | RTX 4070    | 103             | 19               | 103                    | 17               |
| EWA Perspective 4096²        | lavapipe    | 419             | 119              | 413                    | 279              |
| EWA Perspective 4096²        | SwiftShader | 4129            | 158              | 3743                   | 3393             |
| Shepards, 1024 points, 2048² | RTX 4070    | 61              | 12               | 38                     | 23               |
| Shepards, 1024 points, 2048² | lavapipe    | 1603            | 116              | 1329                   | 1311             |
| Shepards, 1024 points, 2048² | SwiftShader | 6872            | 131              | 6315                   | 6293             |

CPU: Shepards, 1024 points, 2048² 10.4 s (Node.js), 10.8 s (Chrome).

Measured throughput (samples per ms): RTX 4070 30–60 million, lavapipe 1.5–3 million, SwiftShader 200 000–250 000
(EWA; Shepards points count as samples and run ~3× faster there). A device not measured yet starts at
`INITIAL_SAMPLES_PER_MS` = 100 000 (half of SwiftShader), and the dispatch size grows at most 4× per dispatch, so
the first dispatches on any device are short.

### Reading

- The cooperative scan removes the `"ewa-too-heavy"` fallback in practice (only ellipses of more than 2³¹ samples
  remain, a horizon of a source above ~11000²): the 1024² horizon is 30–60× faster than one invocation per pixel on
  the RTX 4070, 9× on lavapipe, and 210–440× faster than the CPU.
- Splitting by cost keeps every dispatch near the target on every adapter (100–210 ms on the software adapters, which
  ran the same work in 0.3–6.3 s dispatches), for 0–20 % more total time (more submissions, and less overlap on the
  RTX 4070 for the Shepards case, whose kernel is short).
- Tiles bound device memory and readback at 2 × 64 MiB plus the source; regions bound the source too.

## GridMapper (2.3)

A map app's workload: many small outputs in a row, each with its own new `GridMapper.fromMapper()` table of a
projection-like mapping (default bicubic, `maxError` 0.05), a 1024 × 768 source, Edge virtual pixels, `backend:
"auto"` after `prepareGpu()` with a warm-up of the same settings. Per job (ms), median of 200 jobs on GPU (60 on
lavapipe) and 20 (10) on CPU; "pipelines" counts the shader modules created during the jobs (none: the program key is
the interpolation only).

```bash
npx tsx bench/grid.ts [jobs]
VK_ICD_FILENAMES=/usr/share/vulkan/icd.d/lvp_icd.json CPU_JOBS=10 npx tsx bench/grid.ts 60
```

| output | resampler         | table build | CPU   | RTX 4070 warm | lavapipe warm | pipelines |
| ------ | ----------------- | ----------- | ----- | ------------- | ------------- | --------- |
| 256²   | point, Bilinear   | 0.5         | 13.5  | 1.71 (8×)     | 1.08 (12×)    | 0         |
| 256²   | EWA RobidouxSharp | 0.5         | 62.7  | 2.97 (21×)    | 5.02 (13×)    | 0         |
| 512²   | point, Bilinear   | 1.1         | 52.1  | 2.05 (25×)    | 2.55 (21×)    | 0         |
| 512²   | EWA RobidouxSharp | 1.1         | 220.0 | 3.64 (60×)    | 14.25 (16×)   | 0         |

The CPU column is from the RTX 4070 run (the lavapipe run's CPU times agree within 5 %). At these sizes the warm GPU
time is mostly the source upload (3 MiB per job) and the readback.
