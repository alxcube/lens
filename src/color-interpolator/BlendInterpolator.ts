import type { PixelAccessor } from "../pixel-accessor";
import type { Color } from "../types";
import { perceptibleReciprocal } from "../utils";
import { readAlphaWeighted, toQuantum } from "./alphaWeighting";
import type { ColorInterpolator } from "./ColorInterpolator";

/**
 * Blend of the nearest 1, 2 or 4 pixels of the 2x2 neighbourhood starting at
 * (floor(x), floor(y)). Ports ImageMagick `BlendInterpolatePixel`
 * (InterpolatePixelInfo() in pixel.c): along each axis, a fraction below
 * 0.25 takes the first pixel, 0.75 and above takes the second one, and
 * anything in between blends both equally. Color channels are weighted by
 * alpha.
 */
export class BlendInterpolator implements ColorInterpolator {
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

    let gamma = 1; // number of pixels blended together
    const deltaY = y - yOffset;
    for (let i = 0; i <= 1; i++) {
      if (deltaY >= 0.75) {
        // take bottom pixels
        weights[i] = weights[i + 2];
        alphas[i] = alphas[i + 2];
        for (let c = 0; c < 3; c++) {
          colors[i * 3 + c] = colors[(i + 2) * 3 + c];
        }
      } else if (deltaY > 0.25) {
        gamma = 2; // blend both pixels in column
        weights[i] += weights[i + 2];
        alphas[i] += alphas[i + 2];
        for (let c = 0; c < 3; c++) {
          colors[i * 3 + c] += colors[(i + 2) * 3 + c];
        }
      }
    }

    const deltaX = x - xOffset;
    if (deltaX >= 0.75) {
      weights[0] = weights[1];
      alphas[0] = alphas[1];
      for (let c = 0; c < 3; c++) {
        colors[c] = colors[3 + c];
      }
    } else if (deltaX > 0.25) {
      gamma *= 2; // blend both rows
      weights[0] += weights[1];
      alphas[0] += alphas[1];
      for (let c = 0; c < 3; c++) {
        colors[c] += colors[3 + c];
      }
    }

    gamma = 1 / gamma;
    const alphaGamma = perceptibleReciprocal(weights[0]);

    return [
      toQuantum(alphaGamma * colors[0], quantumRange), // divide by sum of alpha
      toQuantum(alphaGamma * colors[1], quantumRange),
      toQuantum(alphaGamma * colors[2], quantumRange),
      toQuantum(gamma * alphas[0], quantumRange), // divide by number of pixels
    ];
  }
}
