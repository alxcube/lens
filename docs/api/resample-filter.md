# Resample Filter API

Resample filter uses [weighting functions](/api/weighting-function) for calculating pixel color weights, depending on
distance from EWA ellipse center in EWA resampling.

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

Returns filter practical working support.

---

#### getWeight()

- Param: `x: number`
- Returns: `number`

Returns color weight at given distance from EWA ellipse center.

### Type guard

`isResampleFilter` function checks if given argument is `ResampleFilter` and can be used as type guard.

## ResampleFilterPreset interface

`ResampleFilterPreset` interface is object with predefined resample filter settings.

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

- Type: `WeightingFunctionFactoryName | string`

[Name](/api/weighting-function-name) of weighting function factory. Internally, factory will be supplied by `filterFunctionFactoryArgs` to produce
**filter function**, which is responsible for pixel color weights inside EWA ellipse.

---

#### filterFunctionFactoryArgs

- Type: `number[]`

Array of arguments, which will be passed to corresponding [WeightingFunctionFactory](/api/weighting-function#weightingfunctionfactory-interface).

---

#### windowFunctionFactory

- Type: `WeightingFunctionFactoryName | string`

[Name](/api/weighting-function-name) of weighting function factory. Internally, factory will be supplied by `filterFunctionFactoryArgs` to produce
**window function**, which is responsible for modulation of **filter function**.

---

#### windowFunctionFactoryArgs

- Type: `number[]`

Array of arguments, which will be passed to corresponding [WeightingFunctionFactory](/api/weighting-function#weightingfunctionfactory-interface).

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

Optional filter blur value. Defaults to `1`. The `filterBlur` distortion option multiplies it, like ImageMagick's
`-define filter:blur`. Values below `1e-12` (including `0`, negative values and `NaN`) are
raised to `1e-12`, as in ImageMagick.

---

#### windowSupport

- Type: `number`

Optional filter window support value. By default, equals filter support. The window is skipped (treated as 1) when
the window support is below `1e-12`, as in ImageMagick. The `filterWindowSupport` distortion option replaces it and
rescales `scale` to match.

### Type guard

`isResampleFilterPreset` checks if given argument is `ResampleFilterPreset` and can be used as type guard.

## ResampleFilterPresetsPool interface

[Pool](/api/pool) of built-in filter presets. Keys are [FilterName](/api/filter-name) enum values.

```ts
interface ResampleFilterPresetsPoolKeyMap {
  [FilterName.ROBIDOUX]: ResampleFilterPreset;
  [FilterName.ROBIDOUX_SHARP]: ResampleFilterPreset;
  [FilterName.BOX]: ResampleFilterPreset;
  // ... one entry per FilterName
  [key: FilterName | string]: ResampleFilterPreset;
}

type ResampleFilterPresetsPool = Pool<
  ResampleFilterPreset,
  ResampleFilterPresetsPoolKeyMap
>;
```
