import type { PixelAccessor } from "../pixel-accessor";
import type { Color } from "../types";
import { perceptibleReciprocal } from "../utils";
import { readAlphaWeighted, toQuantum } from "./alphaWeighting";
import type { ColorInterpolator } from "./ColorInterpolator";

/**
 * Bilinear (triangular filter) interpolation of the 2x2 neighbourhood
 * starting at (floor(x), floor(y)). Ports ImageMagick
 * `BilinearInterpolatePixel` (InterpolatePixelInfo() in pixel.c): color
 * channels are weighted by alpha, so transparent pixels don't bleed their
 * color into the result; alpha is interpolated linearly.
 */
export class BilinearInterpolator implements ColorInterpolator {
  /**
   * @inheritDoc
   */
  interpolate(image: PixelAccessor, x: number, y: number): Color {
    const xOffset = Math.floor(x);
    const yOffset = Math.floor(y);
    const { colors, alphas, weights } = readAlphaWeighted(
      image,
      xOffset,
      yOffset,
      2,
      2
    );
    const quantumRange = image.getQuantumRange();

    const deltaX = x - xOffset;
    const deltaY = y - yOffset;
    const epsilonX = 1 - deltaX;
    const epsilonY = 1 - deltaY;

    let gamma =
      epsilonY * (epsilonX * weights[0] + deltaX * weights[1]) +
      deltaY * (epsilonX * weights[2] + deltaX * weights[3]);
    gamma = perceptibleReciprocal(gamma);

    const color = [0, 0, 0, 0];
    for (let c = 0; c < 3; c++) {
      color[c] = toQuantum(
        gamma *
          (epsilonY * (epsilonX * colors[c] + deltaX * colors[3 + c]) +
            deltaY * (epsilonX * colors[6 + c] + deltaX * colors[9 + c])),
        quantumRange
      );
    }

    gamma = perceptibleReciprocal(
      epsilonY * (epsilonX + deltaX) + deltaY * (epsilonX + deltaX)
    );
    color[3] = toQuantum(
      gamma *
        (epsilonY * (epsilonX * alphas[0] + deltaX * alphas[1]) +
          deltaY * (epsilonX * alphas[2] + deltaX * alphas[3])),
      quantumRange
    );

    return color as [number, number, number, number];
  }
}
