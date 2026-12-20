import type { Color } from "../types";
import { perceptibleReciprocal } from "../utils";

/**
 * Blends two colors by the given amounts, weighting each color by its alpha,
 * as ImageMagick's CompositePixelInfoBlend() / CompositePixelInfoPlus()
 * (composite-private.h) do: "Plus" blending of the alpha-weighted colors.
 *
 * Used to mix the resampled color with the matte color by pixel validity
 * (distort.c). Unlike a plain per-channel blend, a transparent matte color
 * only lowers alpha and doesn't darken the resampled color.
 *
 * @internal
 * @param p First color.
 * @param alpha Amount of the first color (0..1).
 * @param q Second color.
 * @param beta Amount of the second color (0..1).
 * @param quantumRange Maximum channel value.
 */
export function compositeBlend(
  p: Color,
  alpha: number,
  q: Color,
  beta: number,
  quantumRange: number
): Color {
  const Sa = (alpha * p[3]) / quantumRange;
  const Da = (beta * q[3]) / quantumRange;
  // 'Plus' blending -- not 'Over' blending
  let gamma = roundToUnity(Sa + Da);
  const resultAlpha = quantumRange * gamma;
  gamma = perceptibleReciprocal(gamma);

  return [
    Math.round(gamma * (Sa * p[0] + Da * q[0])),
    Math.round(gamma * (Sa * p[1] + Da * q[1])),
    Math.round(gamma * (Sa * p[2] + Da * q[2])),
    Math.round(resultAlpha),
  ];
}

/**
 * Clamps value to 0..1 (IM RoundToUnity()).
 *
 * @param value
 */
function roundToUnity(value: number): number {
  return value <= 0 ? 0 : value >= 1 ? 1 : value;
}
