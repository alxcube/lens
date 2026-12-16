# Filter Weighting Functions API

Weighting functions are responsive for pixel color weights, depending on how far pixels are from EWA ellipse center.

## WeightingFunction interface

```ts
interface WeightingFunction {
  (x: number, support: number, windowSupport: number): number;
}
```

## WeightingFunctionFactory interface

`WeightingFunctionFactory` interface creates weighting functions.

```ts
interface WeightingFunctionFactory<FactoryArgs extends number[] = number[]> {
  create(...args: FactoryArgs): WeightingFunction;
}
```

The `create()` method of weighting function factory may accept arguments which may be used to calculate weighting
function arguments.

Weighting functions are called with `x >= 0` (the distance from the ellipse center, divided by blur), the filter
`support` and the `windowSupport`. Most functions ignore the last two; `Lagrange` and `CubicSpline` use them.

Weighting functions fill the EWA weight lookup table once per distortion, so they aren't evaluated per pixel.

Example from lens source - `Gaussian()` function factory:

```ts
export class GaussianFactory implements WeightingFunctionFactory<[number]> {
  create(sigma: number): WeightingFunction {
    const coefficient1 = magickSafeReciprocal(2.0 * sigma * sigma);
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

## WeightingFunctionFactoryPool type

[Pool](/api/pool) of `WeightingFunctionFactory` implementations, which keys are [WeightingFunctionName](/api/weighting-function-name)
enum values.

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
