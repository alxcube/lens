import type { PixelAccessor } from "../pixel-accessor";
import type { Color } from "../types";
import { perceptibleReciprocal } from "../utils";
import { readAlphaWeighted, toQuantum } from "./alphaWeighting";

/**
 * Computes four 1D cubic weights for a sampling location between the second
 * and third input pixels; x is the position relative to the second pixel.
 *
 * @internal
 */
export type CubicWeightsFunction = (x: number) => number[];

/**
 * Catmull-Rom weights (ImageMagick CatromWeights(), pixel.c): Nicolas
 * Robidoux' 10 flops refactoring of the standard four 1D Catmull-Rom weights.
 *
 * @internal
 * @param x
 */
export function catromWeights(x: number): number[] {
  const alpha = 1 - x;
  const beta = -0.5 * x * alpha;
  const w0 = alpha * beta;
  const w3 = x * beta;
  // The computation of the inner weights from the outer ones works for all
  // Keys cubics.
  const gamma = w3 - w0;
  return [w0, alpha - w0 + gamma, x - w3 - gamma, w3];
}

/**
 * Cubic B-spline smoothing weights (ImageMagick SplineWeights(), pixel.c):
 * Nicolas Robidoux' 12 flops refactoring.
 *
 * @internal
 * @param x
 */
export function splineWeights(x: number): number[] {
  const alpha = 1 - x;
  const w3 = (1 / 6) * x * x * x;
  const w0 = (1 / 6) * alpha * alpha * alpha;
  const beta = w3 - w0;
  return [w0, alpha - w0 + beta, x - w3 - beta, w3];
}

/**
 * Sums 16 values of a 4x4 neighbourhood with separable weights (ImageMagick
 * BicubicSum(), pixel.c).
 *
 * @param cx
 * @param cy
 * @param v Values.
 * @param stride Distance between consecutive values in v.
 * @param offset Index of the first value in v.
 */
function bicubicSum(
  cx: number[],
  cy: number[],
  v: number[],
  stride: number,
  offset: number
): number {
  let sum = 0;
  for (let j = 0; j < 4; j++) {
    const row = offset + j * 4 * stride;
    sum +=
      cy[j] *
      (cx[0] * v[row] +
        cx[1] * v[row + stride] +
        cx[2] * v[row + 2 * stride] +
        cx[3] * v[row + 3 * stride]);
  }
  return sum;
}

/**
 * Bicubic interpolation of the 4x4 neighbourhood starting at
 * (floor(x) - 1, floor(y) - 1), as ImageMagick's Catrom and Spline methods
 * (InterpolatePixelInfo(), pixel.c): color channels are weighted by alpha and
 * normalised by the weighted alpha sum; alpha isn't normalised. The result is
 * clamped to the quantum range.
 *
 * @internal
 * @param image
 * @param x
 * @param y
 * @param weights
 */
export function bicubicInterpolate(
  image: PixelAccessor,
  x: number,
  y: number,
  weights: CubicWeightsFunction
): Color {
  const xOffset = Math.floor(x);
  const yOffset = Math.floor(y);
  const pixels = readAlphaWeighted(image, xOffset - 1, yOffset - 1, 4, 4);
  const quantumRange = image.getQuantumRange();
  const cx = weights(x - xOffset);
  const cy = weights(y - yOffset);
  const gamma = perceptibleReciprocal(bicubicSum(cx, cy, pixels.weights, 1, 0));
  return [
    toQuantum(gamma * bicubicSum(cx, cy, pixels.colors, 3, 0), quantumRange),
    toQuantum(gamma * bicubicSum(cx, cy, pixels.colors, 3, 1), quantumRange),
    toQuantum(gamma * bicubicSum(cx, cy, pixels.colors, 3, 2), quantumRange),
    toQuantum(bicubicSum(cx, cy, pixels.alphas, 1, 0), quantumRange),
  ];
}
