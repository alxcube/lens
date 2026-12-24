# Grid (Table of Places)

`GridMapper` is a reverse pixel mapper given by a table: the source places of a regular grid of nodes over the
result image, interpolated between the nodes. It turns any mapping you can compute at some points (a map
projection through proj4, a measured lens profile, a mesh warp) into a built-in mapper: cheap per pixel, with
analytic derivatives for EWA, and it runs on the [GPU backend](/guide/gpu), which can't run custom mappers.

::: info Lens extension
ImageMagick has no such distortion, so there is no `-distort` equivalent and no [compare](/guide/what-is-lens#fidelity-to-imagemagick)
case for it. `GridMapper` has no distortion name: create it and pass it to `distort()`.
:::

```ts
import { distort, GridMapper } from "@alxcube/lens";

// 3 x 2 nodes, 128 px apart, starting at the result point (0, 0)
const mapper = new GridMapper({
  origin: [0, 0],
  step: [128, 128],
  columns: 3,
  rows: 2,
  // (u, v) source place of every node, row by row
  places: [0, 0, 140, 10, 256, 0, 10, 128, 128, 128, 250, 140],
});
const { image: result } = await distort(image, mapper, {
  viewport: { x: 0, y: 0, width: 257, height: 129 },
});
```

Usually you don't write the table by hand: [`GridMapper.fromMapper()`](#from-another-mapper) samples another mapper
(your own custom one) and picks the node step for a given error.

## The table

```ts
new GridMapper({
  origin: [x0, y0], // node (0, 0), in result (output viewport) coordinates
  step: [sx, sy], // node step, > 0
  columns, // node counts, >= 2
  rows,
  places, // (u, v) per node, row by row; NaN = no source place
  derivatives, // optional (du/dx, du/dy, dv/dx, dv/dy) per node, row by row
  validity, // optional signed value per node, positive inside
  interpolation, // "bicubic" (default) or "bilinear"
});
```

Node `(i, j)` (column `i`, row `j`) is at `(x0 + i * sx, y0 + j * sy)`, and its place is
`places[2 * (j * columns + i)]`, `places[2 * (j * columns + i) + 1]`: the source image point (in the coordinates
`reverseMap()` returns) that the result point at the node shows. The table covers `x0 .. x0 + (columns - 1) * sx`
by `y0 .. y0 + (rows - 1) * sy`; points outside it are invalid and get the [matte color](/guide/basic-concepts/virtual-pixels-and-matte).

`places`, `derivatives` and `validity` can be plain arrays or typed arrays (`Float64Array`). Wrong lengths throw
`InvalidArgumentsLength`; a bad origin, step, size or interpolation, or a non-finite value (other than a `NaN`
place), throws `InvalidArgument`.

Remember that result pixel `(x, y)` is sampled at its centre `(x + 0.5, y + 0.5)`: a table for a result image of
`w × h` pixels covers `0 .. w` by `0 .. h`, not `0 .. w - 1`.

## Interpolation

A point in the cell of nodes `(i, j)`, `(i + 1, j)`, `(i, j + 1)`, `(i + 1, j + 1)` has cell coordinates
$s = (x - x_0) / s_x - i$ and $t = (y - y_0) / s_y - j$, both in $[0, 1]$.

**`"bilinear"`** blends the places of the 4 corners:

$$
p = (1-s)(1-t)\,p_{00} + s(1-t)\,p_{10} + (1-s)t\,p_{01} + st\,p_{11}
$$

The places are continuous across cell borders, but their derivatives (the scale and rotation EWA sees) jump there.
The error falls with the square of the step.

**`"bicubic"`** (default) is a bicubic Hermite patch per cell. Each corner gives its place $p$, its derivatives
along the cell $p_s = s_x\,\partial p/\partial x$, $p_t = s_y\,\partial p/\partial y$ and its cross derivative
$p_{st} = s_x s_y\,\partial^2 p/\partial x \partial y$; with the Hermite basis $H_0 = 2s^3 - 3s^2 + 1$,
$H_1 = 3s^2 - 2s^3$, $G_0 = s^3 - 2s^2 + s$, $G_1 = s^3 - s^2$:

$$
p(s, t) = \sum_{a, b \in \{0, 1\}} p_{ab} H_a(s) H_b(t) + p_{s,ab} G_a(s) H_b(t) + p_{t,ab} H_a(s) G_b(t) + p_{st,ab} G_a(s) G_b(t)
$$

The patch matches the places and derivatives of its corners, so places and derivatives are both continuous across
cell borders (C1): no creases in the image, no jumps of the EWA ellipse. The error falls with the third to fourth
power of the step, so a much coarser table does the same job as a bilinear one.

### Node derivatives

The derivatives of each node are the given `derivatives`, used as they are (multiplied by the step). Without them,
they are estimated from the places by finite differences, along the row for $p_s$ and along the column for $p_t$,
using only nodes that have a place:

- central, $(p_{i+1} - p_{i-1}) / 2$, where both neighbours have a place;
- else second-order one-sided, $(-3p_i + 4p_{i+1} - p_{i+2}) / 2$ or $(3p_i - 4p_{i-1} + p_{i-2}) / 2$, where the
  next two nodes on one side have places (the forward side first);
- else first-order one-sided, $p_{i+1} - p_i$ or $p_i - p_{i-1}$ (forward first);
- else 0.

The cross derivative is always estimated with the same rule, as the average of the difference of $p_s$ along the
column and of $p_t$ along the row: $p_{st} = (D_t(p_s) + D_s(p_t)) / 2$.

With exact derivatives, bicubic reproduces exactly any mapping whose $u$ and $v$ are polynomials of degree 3 in
$x, y$ (affine and bilinear mappings included); without them, polynomials of degree 2. Give derivatives when you
have them: with exact ones the error is several times smaller at the same step.

## Validity and edges

A point is valid only if all 4 nodes of its cell have places. A node without a place (`NaN`) takes away the 4 cells
around it, so without more information the valid area ends at whole cells: a staircase along the edge of what the
mapping can show.

For a smooth, anti-aliased edge (a projection's horizon, the rim of a globe), give `validity`: a signed number per
node, positive inside the valid area, for example the distance to its edge in result pixels. In a cell whose 4 nodes
have places, the validity of a point is the bilinear interpolation $w$ of the 4 node values, mapped to a band one
result pixel wide, as ImageMagick does for the [Perspective](/guide/distortions/perspective) horizon:

$$
\text{validity} = \operatorname{clamp}(0.5 + w / \text{scaling},\ 0,\ 1)
$$

`scaling` is `1 / outputScaling`, so the band stays one pixel of the supersampled result wide. Where the validity is
between 0 and 1, the resampled color is blended with the matte color.

The cells the band crosses need places at all 4 corners, also at the nodes just outside the edge: give them places
extrapolated past the edge (and a negative validity), not `NaN`.

## Tiles and seams

A table only covers its own area. When an image is made of tiles (map tiles, for example), give each tile its own
table, covering its result viewport plus one ring of nodes beyond it. Tables whose nodes lie on the same lattice
(multiples of the same step) and have the same places and derivatives at the shared nodes give identical places
and derivatives along the common edge, so the tiles join without a seam. One ring beyond the edge is what the
finite differences at the edge nodes need: with it, both tables estimate the same derivatives there.
[`fromMapper()`](#from-another-mapper) builds tables like that.

## From another mapper

```ts
const table = GridMapper.fromMapper(mapper, viewport, {
  maxError: 0.05, // output pixels
  maxNodes: 65536,
  interpolation: "bicubic",
  step: undefined, // a number or [sx, sy] to fix the step
});
```

`fromMapper()` samples any reverse pixel mapper (for example your own custom one) at the nodes of a table over the
viewport (a `Viewport` or a viewport literal such as `{ x, y, width, height }`):

- Nodes are on multiples of the step and cover the viewport area (pixels `x1 .. x2 + 1`, `y1 .. y2 + 1`) plus one ring
  of nodes beyond it.
- A node where the mapper's `getValidity()` is not above 0, or whose place is not finite, has no place.
- If the mapper is an [`EwaReversePixelMapper`](/api/reverse-pixel-mapper#ewareversepixelmapper-interface) whose
  derivatives aren't constant, its `getPartialDerivatives()` gives the node derivatives; otherwise they are estimated
  (constant derivatives, such as Shepards' identity, may not be the real Jacobian).
- Without `step`, it starts from the largest power of two not above the viewport's larger side and halves the step
  until the error is at most `maxError`. The error is checked at the quarters of every cell over the viewport and of
  its edges (the points that are not nodes): the distance between the table's place and the mapper's place,
  converted to result pixels through the inverse of the table's local Jacobian, the same measure as an image shift.
- A check point where only one of the table and the mapper is valid fails the step.

It returns the table, or throws `InvalidArgument` when the next step would need more than `maxNodes` nodes; the
message gives the error reached. It throws instead of returning a result object because the only useful reaction is
to do something else for that viewport (use the mapper itself, split the area, raise the limits), and the common case
stays a plain value. A `GridMapper` knows its `step`, `origin`, `columns` and `rows`.

Points to know:

- **Edges.** A viewport that the edge of the mapper's valid area crosses can't meet the error at any step (the table
  loses whole cells there), so it ends in the `maxNodes` error. For such viewports, build the table yourself with
  node `validity`, or use the mapper itself.
- **Seams.** Neighbouring tiles may get different automatic steps, and then their common edges agree only within
  about twice `maxError`. For identical edges, pass the same `step` to the tables of neighbouring tiles (for example
  the step the first tile got).
- **Cost.** Each halving samples the mapper at every node and checks it at 15 points per cell. On a smooth
  projection a 256² tile needs a 32 px step with derivatives (121 nodes, under 1 ms) and a 16 px step without
  (361 nodes, about 3 ms) for bicubic; bilinear needs 4 px (4489 nodes, about 20 ms).

## Accuracy

Largest error in result pixels at random points of a 256² area, for a Lambert azimuthal projection composed with a
polynomial (`npm test` checks the convergence):

| Step  | bilinear | bicubic, estimated derivatives | bicubic, exact derivatives |
| ----- | -------- | ------------------------------ | -------------------------- |
| 32 px | 0.78     | 0.11                           | 0.0081                     |
| 16 px | 0.21     | 0.012                          | 0.00056                    |
| 8 px  | 0.053    | 0.0014                         | 0.000038                   |
| 4 px  | 0.013    | 0.00016                        | 0.0000024                  |

Bilinear falls about 4 times per halving, bicubic 8 to 15 times.

## Speed

Per pixel, the table costs about as much as a simple custom mapper: on a 1024² result in Node.js, 0.3 s with the
point resampler and 0.55–0.63 s with EWA (RobidouxSharp), about the same as a custom mapper running the same
interpolation code, and less than half the EWA time of the projection it replaces when that one computes its
derivatives numerically.

## On the GPU

`GridMapper` runs on the [GPU backend](/guide/gpu) with both interpolations, node validity, the point and EWA
resamplers (any filter), every interpolation and virtual pixel method and output scaling. The shader depends only on
the interpolation (`"bicubic"` or `"bilinear"`): a new table, of any size and step, never compiles a new shader,
so a series of tiles with their own tables pays the compilation once. A table larger than the device's storage
buffer limit (millions of nodes: 40 bytes each) runs on CPU with `fallbackReason: "mapper-too-large"`.

For many small outputs in a row, such as map tiles with `backend: "auto"`, call
[`prepareGpu()`](/api/distortion-api#preparegpu) once at startup: `"auto"` then runs outputs from 256 × 256 pixels on
the GPU from the first tile on, instead of waiting for an output large enough to pay for the device request.

```ts
import { prepareGpu, registerGpuBackend } from "@alxcube/lens/gpu";

// projection: your ReversePixelMapper
registerGpuBackend();
await prepareGpu({
  // optional: compile the shader of these tiles now
  warmUp: [
    {
      distortion: GridMapper.fromMapper(projection, { width: 16, height: 16 }),
    },
  ],
});

for (const tile of tiles) {
  const mapper = GridMapper.fromMapper(projection, tile.viewport);
  const { image } = await distort(source, mapper, {
    viewport: tile.viewport,
    backend: "auto",
  });
}
```

The GPU computes in 32-bit floats. The table stores places relative to its own origin, and the shader computes cell
coordinates relative to the table's node (0, 0) in split precision, so result coordinates of 10⁴ and more add no
visible error: at output (12000, 9000) and source places around (10000, 10000), the shader's source places are
within 0.0062 px of the exact projection, against 0.0060 px for the same table on CPU (step 16, `maxError: 0.01`).
GPU and CPU results differ by at most one level per channel (EWA as composited), apart from the usual
[edge cases](/guide/gpu#precision). Adjacent tiles with tables on the same lattice join without a seam on the GPU too.

Measured on a map app's workload: one table per job from `fromMapper()` of a projection, a 1024 × 768 source,
Edge virtual pixels, warm (after `prepareGpu()`), per job in ms (median of 200 jobs on GPU, 20 on CPU; Node.js,
Dawn). No shader was compiled after the warm-up. Building the table takes 0.5 ms (256²) and 1.1–2 ms (512²) on CPU.

| Output, resampler            | CPU | RTX 4070 laptop GPU | lavapipe (software) |
| ---------------------------- | --- | ------------------- | ------------------- |
| 256 × 256, point, Bilinear   | 13  | 1.7 (8×)            | 1.1 (12×)           |
| 256 × 256, EWA RobidouxSharp | 63  | 3.0 (21×)           | 5.0 (13×)           |
| 512 × 512, point, Bilinear   | 52  | 2.1 (25×)           | 2.6 (21×)           |
| 512 × 512, EWA RobidouxSharp | 220 | 3.6 (60×)           | 14 (16×)            |

At these sizes the GPU time is mostly the source upload and the readback (the 3 MiB source is uploaded per job).
