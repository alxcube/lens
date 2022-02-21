/**
 * Built-in filter presets names.
 *
 * @category Resample Filter
 */
export declare enum FilterName {
    /**
     * * Filter function: Cubic BC; B = 0.37821575509399867, C = 0.31089212245300067.
     * * Window function: Box.
     * * Support: 2.
     * * Scale: 1.1685777620836932.
     * * Blur: 1.
     */
    ROBIDOUX = "Robidoux",
    /**
     * * Filter function: Cubic BC; B = 0.2620145123990142, C = 0.3689927438004929.
     * * Window function: Box.
     * * Support: 2.
     * * Scale: 1.105822933719019.
     * * Blur: 1.
     */
    ROBIDOUX_SHARP = "RobidouxSharp",
    /**
     * * Filter function: Box.
     * * Window function: Box.
     * * Support: 0.5.
     * * Scale: 0.5.
     * * Blur: 1
     */
    BOX = "Box",
    /**
     * Not implemented.
     */
    TRIANGLE = "Triangle",
    /**
     * Not implemented.
     */
    HERMITE = "Hermite",
    /**
     * Not implemented.
     */
    HANN = "Hann",
    /**
     * Not implemented.
     */
    HAMMING = "Hamming",
    /**
     * Not implemented.
     */
    BLACKMAN = "Blackman",
    /**
     * Not implemented.
     */
    GAUSSIAN = "Gaussian",
    /**
     * Not implemented.
     */
    QUADRATIC = "Quadratic",
    /**
     * Not implemented.
     */
    CUBIC = "Cubic",
    /**
     * Not implemented.
     */
    CATROM = "Catrom",
    /**
     * Not implemented.
     */
    MITCHELL = "Mitchell",
    /**
     * Not implemented.
     */
    JINC = "Jinc",
    /**
     * Not implemented.
     */
    SINC = "Sinc",
    /**
     * Not implemented.
     */
    SINC_FAST = "SincFast",
    /**
     * Not implemented.
     */
    KAISER = "Kaiser",
    /**
     * Not implemented.
     */
    WELCH = "Welch",
    /**
     * Not implemented.
     */
    PARZEN = "Parzen",
    /**
     * Not implemented.
     */
    BOHMAN = "Bohman",
    /**
     * Not implemented.
     */
    BARTLETT = "Bartlett",
    /**
     * Not implemented.
     */
    LAGRANGE = "Lagrange",
    /**
     * Not implemented.
     */
    LANCZOS = "Lanczos",
    /**
     * Not implemented.
     */
    LANCZOS_SHARP = "LanczosSharp",
    /**
     * Not implemented.
     */
    LANCZOS_2 = "Lanczos2",
    /**
     * Not implemented.
     */
    LANCZOS_2_SHARP = "Lanczos2Sharp",
    /**
     * Not implemented.
     */
    COSINE = "Cosine",
    /**
     * Not implemented.
     */
    SPLINE = "Spline",
    /**
     * Not implemented.
     */
    LANCZOS_RADIUS = "LanczosRadius",
    /**
     * Not implemented.
     */
    CUBIC_SPLINE = "CubicSpline"
}
