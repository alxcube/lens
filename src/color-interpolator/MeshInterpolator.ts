import type { PixelAccessor } from "../pixel-accessor";
import type { Color } from "../types";
import { perceptibleReciprocal } from "../utils";
import { readAlphaWeighted, toQuantum } from "./alphaWeighting";
import type { ColorInterpolator } from "./ColorInterpolator";

/**
 * Pixel luma (ImageMagick GetPixelLuma(), pixel-accessor.h): Rec. 709 luma
 * of the raw channel values, or the channel value itself for gray pixels.
 *
 * @param color
 */
function luma(color: Color): number {
  const [red, green, blue] = color;
  if (red === green && green === blue) {
    return red;
  }
  return 0.212656 * red + 0.715158 * green + 0.072186 * blue;
}

/**
 * ImageMagick MeshInterpolate() (pixel.c): linear interpolation in a triangle
 * with corner p at the right angle and corners x, y along the axes.
 *
 * @param deltaX
 * @param deltaY
 * @param p
 * @param x
 * @param y
 */
function meshInterpolate(
  deltaX: number,
  deltaY: number,
  p: number,
  x: number,
  y: number
): number {
  return deltaX * x + deltaY * y + (1 - deltaX - deltaY) * p;
}

/**
 * Triangular mesh interpolation of the 2x2 neighbourhood starting at
 * (floor(x), floor(y)). Ports ImageMagick `MeshInterpolatePixel`
 * (InterpolatePixelInfo() in pixel.c): the square is split into two
 * triangles along the diagonal whose corners have the closer luma, and the
 * color is interpolated linearly inside the triangle holding the point.
 * Color channels are weighted by alpha.
 */
export class MeshInterpolator implements ColorInterpolator {
  /**
   * @inheritDoc
   */
  interpolate(image: PixelAccessor, x: number, y: number): Color {
    const xOffset = Math.floor(x);
    const yOffset = Math.floor(y);
    const quantumRange = image.getQuantumRange();
    const { pixels, colors, alphas, weights } = readAlphaWeighted(
      image,
      xOffset,
      yOffset,
      2,
      2
    );
    const lumaX = luma(pixels[0]) - luma(pixels[3]);
    const lumaY = luma(pixels[1]) - luma(pixels[2]);

    let deltaX = x - xOffset;
    let deltaY = y - yOffset;
    // Corner pixel indices (p, x, y) of the triangle, as in MeshInterpolate().
    let corners: [number, number, number];
    if (Math.abs(lumaX) < Math.abs(lumaY)) {
      // Diagonal 0-3 NW-SE.
      if (deltaX <= deltaY) {
        // Bottom-left triangle (pixel: 2, diagonal: 0-3).
        deltaY = 1 - deltaY;
        corners = [2, 3, 0];
      } else {
        // Top-right triangle (pixel: 1, diagonal: 0-3).
        deltaX = 1 - deltaX;
        corners = [1, 0, 3];
      }
    } else {
      // Diagonal 1-2 NE-SW.
      if (deltaX <= 1 - deltaY) {
        // Top-left triangle (pixel: 0, diagonal: 1-2).
        corners = [0, 1, 2];
      } else {
        // Bottom-right triangle (pixel: 3, diagonal: 1-2).
        deltaX = 1 - deltaX;
        deltaY = 1 - deltaY;
        corners = [3, 2, 1];
      }
    }

    const [p, px, py] = corners;
    const mesh = (values: number[], stride = 1, offset = 0) =>
      meshInterpolate(
        deltaX,
        deltaY,
        values[p * stride + offset],
        values[px * stride + offset],
        values[py * stride + offset]
      );
    const gamma = perceptibleReciprocal(mesh(weights));
    const alphaGamma = meshInterpolate(deltaX, deltaY, 1, 1, 1);

    return [
      toQuantum(gamma * mesh(colors, 3, 0), quantumRange),
      toQuantum(gamma * mesh(colors, 3, 1), quantumRange),
      toQuantum(gamma * mesh(colors, 3, 2), quantumRange),
      toQuantum(alphaGamma * mesh(alphas), quantumRange),
    ];
  }
}
