# WeightingFunctionName enum

Enum of built-in weighting functions.

```ts
enum WeightingFunctionName {
  BOX = "Box",
  CUBIC_BC = "CubicBC",
}
```

## BOX

A Box filter is an equal weighting function (all weights equal). DO NOT LIMIT results by support or resize point
sampling will work as it requests points beyond its normal 0.0 support size.

## CUBIC_BC

Cubic Filters using B,C determined values:

| Name               |  B  |  C  | Description                        |
| ------------------ | :-: | :-: | ---------------------------------- |
| Mitchell-Netravali | 1/3 | 1/3 | "Balanced" cubic spline filter     |
| Catmull-Rom        |  0  | 1/2 | Interpolatory and exact on linears |
| Spline             |  1  |  0  | B-Spline Gaussian approximation    |
| Hermite            |  0  |  0  | B-Spline interpolator              |

::: details
See [paper](https://www.cs.utexas.edu/~fussell/courses/cs384g-fall2013/lectures/mitchell/Mitchell.pdf)
by Mitchell and Netravali, Reconstruction Filters in Computer Graphics Computer Graphics,
Volume 22, Number 4, August 1988
:::

Coefficents are determined from B,C values:

$$ P_0 = \frac{( 6 - 2 B )}{6} = coeff[0] $$
$$ P_1 = 0 $$
$$ P_2 = \frac{(-18 +12 B + 6 C )}{6} = coeff[1] $$
$$ P_3 = \frac{( 12 - 9 B - 6 C )}{6} = coeff[2] $$
$$ Q_0 = \frac{( 8 B + 24 C )}{6} = coeff[3] $$
$$ Q_1 = \frac{( -12 B -48 C )}{6} = coeff[4] $$
$$ Q_2 = \frac{( 6 B + 30 C )}{6} = coeff[5] $$
$$ Q_3 = \frac{( -1 B - 6 C )}{6} = coeff[6] $$

which are used to define the filter:

$$ P_0 + P_1 x + P_2 x^2 + P_3 x^3, 0 <= x < 1 $$
$$ Q_0 + Q_1 x + Q_2 x^2 + Q_3 x^3, 1 <= x < 2 $$

which ensures function is continuous in value and derivative (slope).
