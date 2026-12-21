# Resample Filter API

A resample filter gives the weight of each source pixel in [EWA resampling](/guide/basic-concepts/ewa-resampling-and-filters),
by its distance from the ellipse centre. Built-in filters are made from [weighting functions](/api/weighting-function).

## ResampleFilter interface

```ts
interface ResampleFilter {
  getWorkingSupport(): number;
  getWeight(x: number): number;
}
```

### Methods

#### getWorkingSupport()

- Returns: `number`

Returns the filter's working support: the radius beyond which weights are zero (`support * blur` for presets).

---

#### getWeight()

- Param: `x: number`
- Returns: `number`

Returns the weight at the given distance from the ellipse centre.

EWA resampling doesn't call it per pixel: it builds a lookup table of 1024 weights first (as ImageMagick does) and
looks weights up by the squared distance. So any filter, a custom one included, also runs on the
[GPU backend](/api/distortion-api#backend-1), which gets the table.

### Type guard

`isResampleFilter()` checks if a value is a `ResampleFilter`, and can be used as a type guard.

## ResampleFilterPreset interface

Settings of a resample filter. Every [FilterName](/api/filter-name) is a preset; pass your own as the `filter` option
for a custom filter.

```ts
interface ResampleFilterPreset {
  filterFunctionFactory: WeightingFunctionName | string;
  filterFunctionFactoryArgs: number[];
  windowFunctionFactory: WeightingFunctionName | string;
  windowFunctionFactoryArgs: number[];
  support: number;
  scale: number;
  blur?: number;
  windowSupport?: number;
}
```

### Properties

#### filterFunctionFactory

- Type: `WeightingFunctionName | string`

[Name](/api/weighting-function-name) of the weighting function factory that creates the **filter function**, with
`filterFunctionFactoryArgs`. The filter function gives the weights inside the EWA ellipse.

---

#### filterFunctionFactoryArgs

- Type: `number[]`

Arguments for the [WeightingFunctionFactory](/api/weighting-function#weightingfunctionfactory-interface) (e.g.
`[b, c]` for `CubicBC`), or `[]`.

---

#### windowFunctionFactory

- Type: `WeightingFunctionName | string`

[Name](/api/weighting-function-name) of the weighting function factory that creates the **window function**, with
`windowFunctionFactoryArgs`. The window function modulates the filter function (`Box` for none).

---

#### windowFunctionFactoryArgs

- Type: `number[]`

Arguments for the [WeightingFunctionFactory](/api/weighting-function#weightingfunctionfactory-interface) (e.g.
`[b, c]` for `CubicBC`), or `[]`.

---

#### support

- Type: `number`

Filter support value. Lens filters are only used cylindrically (EWA), so this is the cylindrical support, as
ImageMagick's `AcquireResizeFilter()` sets it: e.g. `2` for `Robidoux`, `sqrt(2)/2` (`Math.SQRT1_2`) for `Box`, the
third Jinc zero `3.2383154841662362` for 3-lobe Jinc filters such as `Lanczos`. See [FilterName](/api/filter-name)
for every preset. The working support is `support * blur`.

---

#### scale

- Type: `number`

Window scale: the window function is evaluated at `x * scale`. As ImageMagick's `ResizeFilter.scale`, it is the
window function's first zero crossing divided by the window support (e.g. `1.2196698912665045 / 3.2383154841662362`
for a Jinc window on a 3-lobe Jinc filter, `1 / support` for Hann). It has no effect with a `Box` window.

---

#### blur

- Type: `number`

Optional filter blur, default `1`: the filter is stretched by this factor (`> 1` blurs, `< 1` sharpens). The `filterBlur` distortion option multiplies it, like ImageMagick's
`-define filter:blur`. Values below `1e-12` (including `0`, negative values and `NaN`) are
raised to `1e-12`, as in ImageMagick.

---

#### windowSupport

- Type: `number`

Optional window support, default `support`. The window is skipped (treated as 1) when
the window support is below `1e-12`, as in ImageMagick. The `filterWindowSupport` distortion option replaces it and
rescales `scale` to match.

### Type guard

`isResampleFilterPreset()` checks if a value is a `ResampleFilterPreset`, and can be used as a type guard.

## ResampleFilterPresetsPool interface

[Pool](/api/pool) of filter presets. Its keys are the [FilterName](/api/filter-name) values. Add a preset to it
(`serviceContainer.resolve("ResampleFilterPresetsPool")`) to use it by name.

```ts
interface ResampleFilterPresetsPoolKeyMap {
  [FilterName.ROBIDOUX]: ResampleFilterPreset;
  [FilterName.ROBIDOUX_SHARP]: ResampleFilterPreset;
  [FilterName.BOX]: ResampleFilterPreset;
  // ... one entry per FilterName
  [key: string]: ResampleFilterPreset;
}

type ResampleFilterPresetsPool = Pool<
  ResampleFilterPreset,
  ResampleFilterPresetsPoolKeyMap
>;
```
