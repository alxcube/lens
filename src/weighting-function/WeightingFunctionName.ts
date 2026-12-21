/**
 * Built-in weighting function names.
 */
export enum WeightingFunctionName {
  /**
   * A Box filter is an equal weighting function (all weights equal).
   * DO NOT LIMIT results by support or resize point sampling will work
   * as it requests points beyond its normal 0.0 support size.
   */
  BOX = "Box",

  /**
   * Cubic Filters using B,C determined values:
   * ```
   *     Mitchell-Netravali  B = 1/3 C = 1/3  "Balanced" cubic spline filter
   *     Catmull-Rom         B = 0   C = 1/2  Interpolatory and exact on linears
   *     Spline              B = 1   C = 0    B-Spline Gaussian approximation
   *     Hermite             B = 0   C = 0    B-Spline interpolator
   * ```
   *
   * See paper by Mitchell and Netravali, Reconstruction Filters in Computer Graphics Computer Graphics,
   * Volume 22, Number 4, August 1988
   * @link https://www.cs.utexas.edu/~fussell/courses/cs384g-fall2013/lectures/mitchell/Mitchell.pdf
   *
   * Coefficents are determined from B,C values:
   * ```
   *    P0 = (  6 - 2*B       )/6 = coeff[0]
   *    P1 =         0
   *    P2 = (-18 +12*B + 6*C )/6 = coeff[1]
   *    P3 = ( 12 - 9*B - 6*C )/6 = coeff[2]
   *    Q0 = (      8*B +24*C )/6 = coeff[3]
   *    Q1 = (    -12*B -48*C )/6 = coeff[4]
   *    Q2 = (      6*B +30*C )/6 = coeff[5]
   *    Q3 = (    - 1*B - 6*C )/6 = coeff[6]
   * ```
   * which are used to define the filter:
   * ```
   *    P0 + P1*x + P2*x^2 + P3*x^3      0 <= x < 1
   *    Q0 + Q1*x + Q2*x^2 + Q3*x^3      1 <= x < 2
   * ```
   * which ensures function is continuous in value and derivative (slope).
   */
  CUBIC_BC = "CubicBC",

  /**
   * Triangle (tent) function: `1 - x` for `x < 1`, else `0`. Bartlett window.
   */
  TRIANGLE = "Triangle",

  /**
   * Hann cosine window: `0.5 + 0.5 * cos(pi * x)`.
   */
  HANN = "Hann",

  /**
   * Hamming offset cosine window: `0.54 + 0.46 * cos(pi * x)`.
   */
  HAMMING = "Hamming",

  /**
   * Blackman 2nd order cosine window: `0.42 + 0.5 * cos(pi * x) + 0.08 * cos(2 * pi * x)`.
   */
  BLACKMAN = "Blackman",

  /**
   * Gaussian `exp(-x^2 / (2 * sigma^2))`. Factory argument: `sigma` (ImageMagick default `0.5`).
   */
  GAUSSIAN = "Gaussian",

  /**
   * Quadratic B-Spline approximation of Gaussian, support 1.5.
   */
  QUADRATIC = "Quadratic",

  /**
   * Jinc `J1(pi * x) / x` (`pi / 2` at 0), the radial counterpart of Sinc.
   */
  JINC = "Jinc",

  /**
   * Sinc `sin(pi * x) / (pi * x)` computed with a trig call.
   */
  SINC = "Sinc",

  /**
   * Fast polynomial approximation of Sinc over `[-4, 4]` (ImageMagick Q16 coefficients), trig call beyond.
   */
  SINC_FAST = "SincFast",

  /**
   * Kaiser (Bessel) window `I0(beta * sqrt(1 - x^2)) / I0(beta)`. Factory argument: `beta` (ImageMagick default `6.5`).
   */
  KAISER = "Kaiser",

  /**
   * Welch parabolic window: `1 - x^2` for `x < 1`, else `0`.
   */
  WELCH = "Welch",

  /**
   * Bohman window: `(1 - x) * cos(pi * x) + sin(pi * x) / pi`.
   */
  BOHMAN = "Bohman",

  /**
   * Lagrange piecewise polynomial fit of Sinc. Its order is `trunc(2 * windowSupport)`; `0` beyond the support.
   */
  LAGRANGE = "Lagrange",

  /**
   * Cosine window: `cos(pi / 2 * x)`.
   */
  COSINE = "Cosine",

  /**
   * Piecewise cubic spline with 2, 3 or 4 lobes, picked by the filter support (`<= 2`, `<= 3`, larger).
   */
  CUBIC_SPLINE = "CubicSpline",
}
