import type { Color } from "../types";

/**
 * Blends two colors by given weights.
 *
 * @param color1 First color to blend.
 * @param color2 Second color to blend.
 * @param balance First color's weight.
 * @public
 */
export function blendColors(
  color1: Color,
  color2: Color,
  balance = 0.5
): Color {
  const weight2 = 1 - balance;
  const result = [0, 0, 0, 0];

  for (let i = 0; i < 4; i++) {
    result[i] = Math.round(color1[i] * balance + color2[i] * weight2);
  }

  return result as unknown as Color;
}
