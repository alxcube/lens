# GridMapper API

A reverse pixel mapper given by a table of source places over the result image. See the
[Grid guide](/guide/distortions/grid) for the interpolation, validity, seams and accuracy. A Lens extension with
no ImageMagick equivalent.

```ts
import { GridMapper } from "@alxcube/lens";
```

## GridMapper class

Implements [`EwaReversePixelMapper`](/api/reverse-pixel-mapper#ewareversepixelmapper-interface).

### Constructor

```ts
new GridMapper(options: GridMapperOptions)
```

- Throws `InvalidArgumentsLength` when `places`, `derivatives` or `validity` don't have the length of the grid.
- Throws `InvalidArgument` for a bad origin, step, size or interpolation, or a non-finite value (other than a `NaN`
  place, which means no place).

### Properties

| Property                       | Type                        | Description                                 |
| ------------------------------ | --------------------------- | ------------------------------------------- |
| `origin`                       | `readonly [number, number]` | Position of node (0, 0).                    |
| `step`                         | `readonly [number, number]` | Node step `[sx, sy]`.                       |
| `columns`                      | `number`                    | Node columns.                               |
| `rows`                         | `number`                    | Node rows.                                  |
| `interpolation`                | `GridInterpolation`         | `"bicubic"` or `"bilinear"`.                |
| `isConstantPartialDerivatives` | `false`                     | The derivatives change from point to point. |

### Methods

#### reverseMap()

- Params: `x: number`, `y: number` - result image point.
- Returns: `Point` - the interpolated source place.

Outside the valid area the result is an extrapolation of the nearest cell and has no meaning (`getValidity()` is
0 there, so resamplers don't use it).

---

#### getValidity()

- Params: `x: number`, `y: number`, `scaling: number`.
- Returns: `number` in `[0, 1]`.

`0` outside the grid and in cells with a node without a place; else `1`, or with node `validity`
`clamp(0.5 + w / scaling, 0, 1)`, where `w` is the bilinear interpolation of the cell's node values.

---

#### getPartialDerivatives()

- Params: `x: number`, `y: number`.
- Returns: `PartialDerivatives` - `[du/dx, du/dy, dv/dx, dv/dy]` of the interpolant, analytic.

---

#### GridMapper.fromMapper()

```ts
static fromMapper(
  mapper: ReversePixelMapper,
  viewport: Viewport | ViewportLiteral,
  options?: GridMapperFromMapperOptions
): GridMapper
```

Builds a table that approximates `mapper` over `viewport` plus one ring of nodes, halving the step until the error
is at most `maxError` result pixels (or with a fixed `step`). Throws `InvalidArgument` when that needs more than
`maxNodes` nodes, or for bad options. See [From another mapper](/guide/distortions/grid#from-another-mapper).

## GridMapperOptions interface

| Option          | Type                        | Default     | Description                                                                                          |
| --------------- | --------------------------- | ----------- | ---------------------------------------------------------------------------------------------------- |
| `origin`        | `readonly [number, number]` |             | Node (0, 0), in result (output viewport) coordinates.                                                |
| `step`          | `readonly [number, number]` |             | Node step `[sx, sy]`, both > 0.                                                                      |
| `columns`       | `number`                    |             | Node columns, an integer >= 2.                                                                       |
| `rows`          | `number`                    |             | Node rows, an integer >= 2.                                                                          |
| `places`        | `ArrayLike<number>`         |             | `(u, v)` per node, row by row (`2 * columns * rows` numbers). `NaN` = no source place.               |
| `derivatives`   | `ArrayLike<number>`         | estimated   | `(du/dx, du/dy, dv/dx, dv/dy)` per node, row by row (`4 * columns * rows`). Used as given.           |
| `validity`      | `ArrayLike<number>`         | none        | Signed value per node (`columns * rows` finite numbers), positive inside, e.g. distance to the edge. |
| `interpolation` | `GridInterpolation`         | `"bicubic"` | `"bicubic"` (Hermite, C1) or `"bilinear"`.                                                           |

## GridMapperFromMapperOptions interface

| Option          | Type                                  | Default     | Description                                                                         |
| --------------- | ------------------------------------- | ----------- | ----------------------------------------------------------------------------------- |
| `maxError`      | `number`                              | `0.05`      | Largest accepted error, in result pixels.                                           |
| `maxNodes`      | `number`                              | `65536`     | Largest accepted number of nodes.                                                   |
| `interpolation` | `GridInterpolation`                   | `"bicubic"` | Interpolation of the table.                                                         |
| `step`          | `number \| readonly [number, number]` | automatic   | Fixed node step, without the error search: the same for neighbouring tiles' tables. |

## GridInterpolation type

```ts
type GridInterpolation = "bicubic" | "bilinear";
```
