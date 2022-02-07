/**
 * Built-in filter presets names.
 */
export declare enum FilterName {
    /**
     * * Filter function: Cubic BC; B = 0.37821575509399867, C = 0.31089212245300067.
     * * Window function: Box.
     * * Support: 2.
     * * Scale: 1.1685777620836932.
     * * Blur: 1.
     */
    ROBIDOUX = "robidoux",
    /**
     * * Filter function: Cubic BC; B = 0.2620145123990142, C = 0.3689927438004929.
     * * Window function: Box.
     * * Support: 2.
     * * Scale: 1.105822933719019.
     * * Blur: 1.
     */
    ROBIDOUX_SHARP = "robidoux_sharp"
}
