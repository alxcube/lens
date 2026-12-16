/**
 * Built-in resample filter presets names. They are ImageMagick's `-filter`
 * names, set up as ImageMagick does for cylindrical (EWA) use with
 * `-distort`. The window scale of each preset is the window's first zero
 * crossing divided by the support.
 */
export enum FilterName {
  /**
   * Keys cubic tuned for EWA (the default). Filter: CubicBC, B = 0.37821575509399867, C = 0.31089212245300067. Window: Box. Support: 2.
   */
  ROBIDOUX = "Robidoux",

  /**
   * Sharper version of Robidoux. Filter: CubicBC, B = 0.2620145123990142, C = 0.3689927438004929. Window: Box. Support: 2.
   */
  ROBIDOUX_SHARP = "RobidouxSharp",

  /**
   * Box (equal weights). Filter: Box. Window: Box. Support: sqrt(2)/2 (cylindrical Box, as in ImageMagick).
   */
  BOX = "Box",

  /**
   * Triangle (cone). Filter: Triangle. Window: Box. Support: 1.
   */
  TRIANGLE = "Triangle",

  /**
   * Hermite cubic. Filter: CubicBC, B = 0, C = 0. Window: Box. Support: 1.
   */
  HERMITE = "Hermite",

  /**
   * Hann-windowed Jinc. Filter: Jinc. Window: Hann. Support: 3.2383154841662362 (3 lobes).
   */
  HANN = "Hann",

  /**
   * Hamming-windowed Jinc. Filter: Jinc. Window: Hamming. Support: 3.2383154841662362 (3 lobes).
   */
  HAMMING = "Hamming",

  /**
   * Blackman-windowed Jinc. Filter: Jinc. Window: Blackman. Support: 3.2383154841662362 (3 lobes).
   */
  BLACKMAN = "Blackman",

  /**
   * Gaussian, sigma 0.5. Filter: Gaussian. Window: Box. Support: 2.
   */
  GAUSSIAN = "Gaussian",

  /**
   * Quadratic B-spline approximation of Gaussian. Filter: Quadratic. Window: Box. Support: 1.5.
   */
  QUADRATIC = "Quadratic",

  /**
   * Cubic B-spline. Filter: CubicBC, B = 1, C = 0. Window: Box. Support: 2.
   */
  CUBIC = "Cubic",

  /**
   * Catmull-Rom cubic. Filter: CubicBC, B = 0, C = 1/2. Window: Box. Support: 2.
   */
  CATROM = "Catrom",

  /**
   * Mitchell-Netravali cubic. Filter: CubicBC, B = 1/3, C = 1/3. Window: Box. Support: 2.
   */
  MITCHELL = "Mitchell",

  /**
   * Raw (unwindowed) 3-lobe Jinc. Filter: Jinc. Window: Box. Support: 3.2383154841662362.
   */
  JINC = "Jinc",

  /**
   * Raw (unwindowed) 4-lobe Sinc, not promoted to Jinc. Filter: Sinc. Window: Box. Support: 4.
   */
  SINC = "Sinc",

  /**
   * Raw (unwindowed) 4-lobe fast Sinc approximation, not promoted to Jinc. Filter: SincFast. Window: Box. Support: 4.
   */
  SINC_FAST = "SincFast",

  /**
   * Kaiser-windowed Jinc, beta 6.5. Filter: Jinc. Window: Kaiser. Support: 3.2383154841662362 (3 lobes).
   */
  KAISER = "Kaiser",

  /**
   * Same as Lanczos: ImageMagick maps Welch to a Lanczos filter, and cylindrical Lanczos replaces the Welch window by Jinc. Filter: Jinc. Window: Jinc. Support: 3.2383154841662362.
   */
  WELCH = "Welch",

  /**
   * Parzen (cubic B-spline) windowed Jinc. Filter: Jinc. Window: CubicBC, B = 1, C = 0. Support: 3.2383154841662362 (3 lobes).
   */
  PARZEN = "Parzen",

  /**
   * Bohman-windowed Jinc. Filter: Jinc. Window: Bohman. Support: 3.2383154841662362 (3 lobes).
   */
  BOHMAN = "Bohman",

  /**
   * Bartlett (triangle) windowed Jinc. Filter: Jinc. Window: Triangle. Support: 3.2383154841662362 (3 lobes).
   */
  BARTLETT = "Bartlett",

  /**
   * Lagrange-4 (piecewise cubic) approximation of Sinc. Filter: Lagrange. Window: Box. Support: 2.
   */
  LAGRANGE = "Lagrange",

  /**
   * 3-lobe Jinc-windowed Jinc (cylindrical Lanczos). Filter: Jinc. Window: Jinc. Support: 3.2383154841662362.
   */
  LANCZOS = "Lanczos",

  /**
   * Slightly sharpened Lanczos. Filter: Jinc. Window: Jinc. Support: 3.2383154841662362. Blur: 0.9812505644269356.
   */
  LANCZOS_SHARP = "LanczosSharp",

  /**
   * 2-lobe Jinc-windowed Jinc. Filter: Jinc. Window: Jinc. Support: 2.2331305943815286.
   */
  LANCZOS_2 = "Lanczos2",

  /**
   * Sharpened 2-lobe Lanczos. Filter: Jinc. Window: Jinc. Support: 2.2331305943815286. Blur: 0.9549963639785485.
   */
  LANCZOS_2_SHARP = "Lanczos2Sharp",

  /**
   * Same as Lanczos: ImageMagick maps Cosine to a Lanczos filter, and cylindrical Lanczos replaces the Cosine window by Jinc. Filter: Jinc. Window: Jinc. Support: 3.2383154841662362.
   */
  COSINE = "Cosine",

  /**
   * Cubic B-spline (same as Cubic). Filter: CubicBC, B = 1, C = 0. Window: Box. Support: 2.
   */
  SPLINE = "Spline",

  /**
   * Lanczos blurred to an integer working support of 3. Filter: Jinc. Window: Jinc. Support: 3.2383154841662362. Blur: 3 / 3.2383154841662362.
   */
  LANCZOS_RADIUS = "LanczosRadius",

  /**
   * 2-lobe cubic spline. Filter: CubicSpline. Window: Box. Support: 2.
   */
  CUBIC_SPLINE = "CubicSpline",
}
