# Filter Weighting Functions API

Weighting functions give the weight of a pixel by its distance from the EWA ellipse centre. A
[resample filter preset](/api/resample-filter#resamplefilterpreset-interface) combines two of them: a filter function
and a window function.

## WeightingFunction interface

```ts
interface WeightingFunction {
  (x: number, support: number, windowSupport: number): number;
}
```

## WeightingFunctionFactory interface

Creates weighting functions.

```ts
interface WeightingFunctionFactory<FactoryArgs extends number[] = number[]> {
  create(...args: FactoryArgs): WeightingFunction;
}
```

`create()` takes the factory arguments of the preset (`filterFunctionFactoryArgs` or `windowFunctionFactoryArgs`) and
returns the function.

Weighting functions are called with `x >= 0` (the distance from the ellipse centre, divided by blur), the filter
`support` and the `windowSupport`. Most functions ignore the last two; `Lagrange` and `CubicSpline` use them.

Weighting functions fill the EWA weight lookup table once per distortion, so they aren't evaluated per pixel.

The `Gaussian` factory from the Lens source:

```ts
export class GaussianFactory implements WeightingFunctionFactory<[number]> {
  create(sigma: number): WeightingFunction {
    const coefficient1 = perceptibleReciprocal(2.0 * sigma * sigma);
    return function gaussian(x: number): number {
      return Math.exp(-coefficient1 * x * x);
    };
  }
}
```

Built-in factories: `BoxFactory`, `CubicBCFactory` (args `[b, c]`), `TriangleFactory`, `HannFactory`,
`HammingFactory`, `BlackmanFactory`, `GaussianFactory` (args `[sigma]`), `QuadraticFactory`, `JincFactory`,
`SincFactory`, `SincFastFactory`, `KaiserFactory` (args `[beta]`), `WelchFactory`, `BohmanFactory`,
`LagrangeFactory`, `CosineFactory`, `CubicSplineFactory`. See [WeightingFunctionName](/api/weighting-function-name)
for the formulas.

## WeightingFunctionFactoriesPool type

[Pool](/api/pool) of `WeightingFunctionFactory` implementations. Its keys are the
[WeightingFunctionName](/api/weighting-function-name) values.

```ts
interface WeightingFunctionFactoriesPoolKeyMap {
  [WeightingFunctionName.BOX]: BoxFactory;
  [WeightingFunctionName.CUBIC_BC]: CubicBCFactory;
  [WeightingFunctionName.TRIANGLE]: TriangleFactory;
  // ... one entry per WeightingFunctionName
  [key: string]: WeightingFunctionFactory;
}

type WeightingFunctionFactoriesPool = Pool<
  WeightingFunctionFactory,
  WeightingFunctionFactoriesPoolKeyMap
>;
```
