/**
 * Color type.
 *
 * Array of 4 elements representing color channel values:
 * 0: red;
 * 1: green;
 * 2: blue;
 * 3: alpha.
 * Each channel value must be in range [0; _QuantumRange_].
 * Alpha channel must be 0 for completely transparent color and quantumRange (255 for 8 bit
 * per channel images) for 100% opaque color.
 * @public
 */
export type Color = [number, number, number, number];
