# WeightingFunctionName enum

Enum of built-in weighting functions. They are ported from ImageMagick 7.1.2 `MagickCore/resize.c`; the names are
the [WeightingFunctionFactoriesPool](/api/weighting-function#weightingfunctionfactoriespool-type) keys.

```ts
enum WeightingFunctionName {
  BOX = "Box",
  CUBIC_BC = "CubicBC",
  TRIANGLE = "Triangle",
  HANN = "Hann",
  HAMMING = "Hamming",
  BLACKMAN = "Blackman",
  GAUSSIAN = "Gaussian",
  QUADRATIC = "Quadratic",
  JINC = "Jinc",
  SINC = "Sinc",
  SINC_FAST = "SincFast",
  KAISER = "Kaiser",
  WELCH = "Welch",
  BOHMAN = "Bohman",
  LAGRANGE = "Lagrange",
  COSINE = "Cosine",
  CUBIC_SPLINE = "CubicSpline",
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

## TRIANGLE

Triangle (tent) function, also the Bartlett window: $1 - x$ for $x < 1$, else $0$.

## HANN

Hann cosine window: $0.5 + 0.5 \cos(\pi x)$.

## HAMMING

Hamming offset cosine window: $0.54 + 0.46 \cos(\pi x)$.

## BLACKMAN

Blackman 2nd order cosine window: $0.42 + 0.5 \cos(\pi x) + 0.08 \cos(2 \pi x)$, computed with one trig call as $0.34 + c (0.5 + 0.16 c)$, $c = \cos(\pi x)$.

## GAUSSIAN

Gaussian $e^{-x^2 / (2 \sigma^2)}$, not normalised. Factory argument: `sigma` (ImageMagick default `0.5`, `-define filter:sigma`).

## QUADRATIC

Quadratic B-spline approximation of Gaussian: $0.75 - x^2$ for $x < 0.5$, $0.5 (x - 1.5)^2$ for $x < 1.5$, else $0$.

## JINC

Jinc $J_1(\pi x) / x$, $\pi / 2$ at $0$ (not normalised, as in ImageMagick). The radial counterpart of Sinc, used for cylindrical (EWA) filters. $J_1$ is ImageMagick's `BesselOrderOne()` approximation.

## SINC

Sinc $\sin(\pi x) / (\pi x)$, $1$ at $0$, computed with a trig call.

## SINC_FAST

Polynomial approximation of Sinc on $[-4, 4]$ by Nicolas Robidoux and Chantal Racette (the coefficients of ImageMagick's 16-bit build, max. relative error $2.2 \cdot 10^{-8}$), trig formula beyond.

## KAISER

Kaiser (Bessel) window $I_0(\beta \sqrt{1 - x^2}) / I_0(\beta)$ for $0 \le x \le 1$. Factory argument: `beta` (ImageMagick default `6.5`, `-define filter:kaiser-beta`).

## WELCH

Welch parabolic window: $1 - x^2$ for $x < 1$, else $0$.

## BOHMAN

Bohman window: $(1 - x) \cos(\pi x) + \sin(\pi x) / \pi$ (support 1).

## LAGRANGE

Lagrange piecewise polynomial fit of Sinc. Its order is $\lfloor 2 \cdot windowSupport \rfloor$ (support 2 gives a piecewise cubic); $0$ beyond the support. Uses the `support` and `windowSupport` arguments.

## COSINE

Cosine window: $\cos(\pi x / 2)$.

## CUBIC_SPLINE

Piecewise cubic spline with 2, 3 or 4 lobes, picked by the `support` argument ($\le 2$, $\le 3$, larger).
